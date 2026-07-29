import { asc, count, desc, eq } from "drizzle-orm";
import { db } from "../db/client.js";
import { batches, products, transactions, user } from "../db/schema.js";
import {
  daysUntil,
  endOfDay,
  formatDate,
  formatDateTimeCompact,
  formatSignedQuantity,
  relativeTimeFrom,
  startOfDay,
  startOfDaysAgo,
} from "../lib/formatters.js";

function formatTimeOnly(date) {
  return date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function getStatusTone(status) {
  if (status === "Kritis" || status === "Urgent") {
    return "danger";
  }

  if (status === "Menipis" || status === "Waspada" || status === "Pending") {
    return "warning";
  }

  if (status === "Idle") {
    return "warning-soft";
  }

  if (status === "Aktif" || status === "Aman" || status === "Approved") {
    return "success";
  }

  return "default";
}

function getTransactionTone(type) {
  if (type === "Barang Masuk") {
    return "inbound";
  }

  if (type === "Barang Keluar") {
    return "outbound";
  }

  if (type === "Review") {
    return "danger";
  }

  return "neutral";
}

function getProductStatus(currentStock, minStock) {
  if (currentStock <= Math.max(10, Math.floor(minStock * 0.4))) {
    return "Kritis";
  }

  if (currentStock < minStock) {
    return "Menipis";
  }

  if (currentStock <= Math.round(minStock * 1.2)) {
    return "Waspada";
  }

  return "Aman";
}

function getBatchStatus(batch, now) {
  if (batch.currentQuantity <= 0) {
    return { label: "Habis", tone: "muted" };
  }

  const days = daysUntil(batch.expiryDate, now);
  if (days <= 14) {
    return { label: `${days} hari lagi`, tone: "danger" };
  }

  if (days <= 30) {
    return { label: `${days} hari lagi`, tone: "warning" };
  }

  if (batch.currentQuantity <= Math.max(10, Math.floor(batch.initialQuantity * 0.2))) {
    return { label: "Qty rendah", tone: "warning" };
  }

  return { label: "Aktif", tone: "success" };
}

function formatProductBatch(productName, batchNumber) {
  return `${productName} | ${batchNumber}`;
}

async function getCoreData(now = new Date()) {
  const productRows = await db.select().from(products).orderBy(asc(products.name));
  const batchRows = await db.select().from(batches).orderBy(asc(batches.expiryDate));
  const transactionRows = await db
    .select()
    .from(transactions)
    .orderBy(desc(transactions.createdAt));
  const userRows = await db.select().from(user).orderBy(asc(user.name));

  const productMap = new Map(productRows.map((item) => [item.id, item]));
  const batchMap = new Map(batchRows.map((item) => [item.id, item]));
  const userMap = new Map(userRows.map((item) => [item.id, item]));

  const productsWithStock = productRows.map((product) => {
    const relatedBatches = batchRows.filter((batch) => batch.productId === product.id);
    const currentStock = relatedBatches.reduce(
      (total, batch) => total + batch.currentQuantity,
      0,
    );
    const status = getProductStatus(currentStock, product.minStock);

    return {
      ...product,
      currentStock,
      status,
      tone: getStatusTone(status),
      relatedBatches,
    };
  });

  const enrichedBatches = batchRows.map((batch) => {
    const product = productMap.get(batch.productId);
    const createdBy = batch.createdByUserId ? userMap.get(batch.createdByUserId) : null;

    return {
      ...batch,
      product,
      createdBy,
      status: getBatchStatus(batch, now),
    };
  });

  const enrichedTransactions = transactionRows.map((transaction) => {
    const batch = batchMap.get(transaction.batchId);
    const product = batch ? productMap.get(batch.productId) : null;
    const actor = userMap.get(transaction.userId);

    return {
      ...transaction,
      batch,
      product,
      actor,
      displayType: transaction.type,
      tone: getTransactionTone(transaction.type),
    };
  });

  return {
    now,
    productRows,
    batchRows,
    transactionRows,
    userRows,
    productsWithStock,
    enrichedBatches,
    enrichedTransactions,
  };
}

export async function getLoginPayload() {
  const [result] = await db.select({ value: count() }).from(user);

  return {
    setupRequired: result.value === 0,
  };
}

export async function getDashboardPayload(now = new Date()) {
  const data = await getCoreData(now);

  const lowStockProducts = data.productsWithStock
    .filter((product) => product.currentStock < product.minStock)
    .sort((left, right) => left.currentStock - right.currentStock);

  const expiringSoon = data.enrichedBatches
    .filter((batch) => batch.currentQuantity > 0 && daysUntil(batch.expiryDate, now) <= 30)
    .sort((left, right) => left.expiryDate - right.expiryDate);

  const latestTransactions = data.enrichedTransactions.slice(0, 5).map((item) => ({
    type: item.displayType,
    product: formatProductBatch(item.product?.name || "-", item.batch?.batchNumber || "-"),
    quantity: formatSignedQuantity(item.quantity, item.product?.unit?.toLowerCase() || "unit"),
    time: formatDateTimeCompact(item.createdAt),
    user: item.actor?.name || "-",
    tone: item.tone,
  }));

  const inboundToday = data.enrichedTransactions.filter(
    (item) => item.type === "Barang Masuk" && item.createdAt >= startOfDay(now),
  ).length;
  const outboundToday = data.enrichedTransactions.filter(
    (item) => item.type === "Barang Keluar" && item.createdAt >= startOfDay(now),
  ).length;
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const productsAddedThisMonth = data.productRows.filter(
    (item) => item.createdAt >= monthStart,
  ).length;
  const batchesReceivedToday = data.enrichedBatches.filter(
    (item) => item.receivedAt >= startOfDay(now),
  ).length;
  const criticalProducts = lowStockProducts.filter(
    (item) => item.status === "Kritis",
  ).length;
  const urgentExpiring = expiringSoon.filter(
    (item) => daysUntil(item.expiryDate, now) <= 14,
  ).length;

  const chartDays = [];
  const inbound = [];
  const outbound = [];

  for (let index = 6; index >= 0; index -= 1) {
    const dayStart = startOfDaysAgo(index, now);
    const dayEnd = endOfDay(dayStart);
    const dayTransactions = data.enrichedTransactions.filter(
      (item) => item.createdAt >= dayStart && item.createdAt <= dayEnd,
    );

    chartDays.push(
      dayStart.toLocaleDateString("id-ID", { weekday: "short" }).replace(".", ""),
    );
    inbound.push(
      dayTransactions
        .filter((item) => item.type === "Barang Masuk")
        .reduce((total, item) => total + item.quantity, 0),
    );
    outbound.push(
      dayTransactions
        .filter((item) => item.type === "Barang Keluar")
        .reduce((total, item) => total + item.quantity, 0),
    );
  }

  const inboundTotal = inbound.reduce((total, value) => total + value, 0);
  const outboundTotal = outbound.reduce((total, value) => total + value, 0);
  const peakValue = Math.max(0, ...inbound);
  const peakIndex = inbound.findIndex((value) => value === peakValue);

  return {
    statusCards: [
      {
        label: "Total Produk",
        value: String(data.productRows.length),
        hint: "SKU aktif di gudang utama.",
        tone: "default",
        trend: `${productsAddedThisMonth} ditambahkan bulan ini`,
      },
      {
        label: "Batch Aktif",
        value: String(
          data.enrichedBatches.filter((item) => item.currentQuantity > 0).length,
        ),
        hint: "Batch tersedia dan aktif.",
        tone: "default",
        trend: `${batchesReceivedToday} diterima hari ini`,
      },
      {
        label: "Stok Menipis",
        value: String(lowStockProducts.length),
        hint: "Di bawah stok minimum.",
        tone: "warning",
        trend: `${criticalProducts} item kritis`,
      },
      {
        label: "Akan Kedaluwarsa",
        value: String(expiringSoon.length),
        hint: "Batch 30 hari ke depan.",
        tone: "danger",
        trend: `${urgentExpiring} batch dalam 14 hari`,
      },
    ],
    lowStockRows: lowStockProducts.slice(0, 4).map((item) => ({
      name: item.name,
      meta: `${item.sku} | Rak ${item.rackLocation}`,
      quantity: `${item.currentStock} / ${item.minStock}`,
      status: item.status,
      tone: item.tone,
    })),
    quickActions: [
      {
        title: "Barang Masuk",
        description: "Tambah batch dan stok.",
        tone: "primary",
      },
      {
        title: "Barang Keluar",
        description: "Distribusi dan pemakaian.",
        tone: "default",
      },
    ],
    quickStats: `${inboundToday} masuk | ${outboundToday} keluar`,
    stockTrend: {
      inboundTotal,
      outboundTotal,
      netTotal: inboundTotal - outboundTotal,
      peakLabel: `${chartDays[peakIndex]} | ${peakValue} masuk`,
      peakDay: `Puncak: ${chartDays[peakIndex]}`,
      days: chartDays,
      inbound,
      outbound,
    },
    expiringBatches: expiringSoon.slice(0, 4).map((item) => ({
      name: item.product?.name || "-",
      batch: item.batchNumber,
      days: `${daysUntil(item.expiryDate, now)} hari`,
      tone: item.status.tone,
    })),
    latestTransactions,
  };
}

export async function getProductsPayload(now = new Date()) {
  const data = await getCoreData(now);
  const recentCutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const lowStockCount = data.productsWithStock.filter(
    (item) => item.currentStock < item.minStock,
  ).length;

  const zones = new Map();
  for (const item of data.productsWithStock) {
    const zone = item.rackLocation.split("-")[0];
    zones.set(zone, (zones.get(zone) || 0) + 1);
  }

  const reviewNotes = [
    lowStockCount > 0 ? `${lowStockCount} produk berada di bawah stok minimum` : null,
    data.productsWithStock.some((item) => item.relatedBatches.length === 0)
      ? `${data.productsWithStock.filter((item) => item.relatedBatches.length === 0).length} produk belum punya batch`
      : null,
    data.productsWithStock.some((item) => !item.rackLocation?.trim())
      ? `${data.productsWithStock.filter((item) => !item.rackLocation?.trim()).length} produk belum memiliki lokasi rak`
      : null,
  ].filter(Boolean);

  return {
    metrics: [
      { title: "Total Produk", value: String(data.productRows.length), caption: "SKU aktif" },
      {
        title: "Rak Terisi",
        value: String(new Set(data.productRows.map((item) => item.rackLocation)).size),
        caption: "Zona aktif gudang",
      },
      {
        title: "Stok Menipis",
        value: String(lowStockCount),
        caption: "Perlu replenishment",
        tone: "warning",
      },
      {
        title: "Unit Berbeda",
        value: String(new Set(data.productRows.map((item) => item.unit)).size),
        caption: "Box, strip, pcs, botol",
      },
    ],
    rows: data.productsWithStock.map((item) => ({
      id: item.id,
      name: item.name,
      sku: item.sku,
      unit: item.unit,
      rack: item.rackLocation,
      minStock: String(item.minStock),
      currentStock: item.currentStock,
      status: item.status,
      tone: item.tone,
      isRecentlyAdded: item.createdAt >= recentCutoff,
    })),
    reviewNotes,
    rackDistribution: Array.from(zones.entries()).map(([zone, count], index) => ({
      label: `Zona ${zone}`,
      value: `${count} produk`,
      width: `${data.productRows.length ? Math.round((count / data.productRows.length) * 100) : 0}%`,
      tone: ["teal", "blue", "violet"][index % 3],
    })),
  };
}

export async function getStockInPayload(now = new Date()) {
  const data = await getCoreData(now);
  const start = startOfDay(now);
  const todayInbound = data.enrichedTransactions.filter(
    (item) => item.type === "Barang Masuk" && item.createdAt >= start,
  );
  const pendingQc = data.enrichedBatches.filter((item) => item.qcStatus === "pending");

  return {
    metrics: [
      {
        title: "Penerimaan Hari Ini",
        value: String(todayInbound.length),
        caption: "Transaksi masuk tercatat",
      },
      {
        title: "Batch Baru",
        value: String(
          data.enrichedBatches.filter((item) => item.receivedAt >= start).length,
        ),
        caption: "Batch dibuat hari ini",
      },
      {
        title: "Menunggu QC",
        value: String(pendingQc.length),
        caption: "Perlu verifikasi sebelum dirilis",
        tone: "info",
      },
    ],
    draft: {
      productId: null,
      productName: "",
      batchNumber: "",
      quantity: "",
      expiryDate: "",
      userId: null,
      userName: "",
      notes: "",
      qcStatus: "released",
    },
    latestReceipts: todayInbound.slice(0, 3).map((item) => ({
      title: formatProductBatch(item.product?.name || "-", item.batch?.batchNumber || "-"),
      value: `+${item.quantity}`,
      meta: formatTimeOnly(item.createdAt),
      tone: "inbound",
    })),
    qcQueue: pendingQc.map((item) => ({
      title: `${item.batchNumber} | ${item.product?.name || "-"}`,
      note: "Menunggu verifikasi QC",
      tone: "warning",
    })),
    history: data.enrichedTransactions
      .filter((item) => item.type === "Barang Masuk")
      .slice(0, 8)
      .map((item) => ({
        product: formatProductBatch(item.product?.name || "-", item.batch?.batchNumber || "-"),
        quantity: `+${item.quantity}`,
        expiry: item.batch ? formatDate(item.batch.expiryDate) : "-",
        user: item.actor?.name || "-",
        time: formatTimeOnly(item.createdAt),
      })),
    selectOptions: {
      products: data.productRows.map((item) => ({ id: item.id, name: item.name })),
      users: data.userRows.map((item) => ({ id: item.id, name: item.name })),
    },
  };
}

export async function getStockOutPayload(now = new Date()) {
  const data = await getCoreData(now);
  const start = startOfDay(now);
  const todayOutbound = data.enrichedTransactions.filter(
    (item) => item.type === "Barang Keluar" && item.createdAt >= start,
  );
  const todayOutboundUnits = todayOutbound.reduce(
    (total, item) => total + item.quantity,
    0,
  );
  const priorityBatches = data.enrichedBatches
    .filter((item) => item.currentQuantity > 0)
    .sort((left, right) => left.expiryDate - right.expiryDate)
    .slice(0, 3);

  return {
    metrics: [
      {
        title: "Permintaan Hari Ini",
        value: String(todayOutbound.length),
        caption: "Stok keluar diproses",
      },
      {
        title: "Batch Prioritas",
        value: String(priorityBatches.length),
        caption: "Perlu didistribusi lebih dulu",
        tone: "danger",
      },
      {
        title: "Unit Keluar Hari Ini",
        value: String(todayOutboundUnits),
        caption: "Total kuantitas terdistribusi",
      },
    ],
    draft: {
      batchId: null,
      productName: "",
      batchNumber: "",
      quantity: "",
      type: "Distribusi",
      userId: null,
      userName: "",
      notes: "",
    },
    priorityNotes: priorityBatches.map((item) => ({
      text: `${item.product?.name || "-"} | Batch ${item.batchNumber} | expired ${daysUntil(item.expiryDate, now)} hari`,
      tone: item.status.tone,
    })),
    history: data.enrichedTransactions
      .filter((item) => item.type === "Barang Keluar")
      .slice(0, 8)
      .map((item) => ({
        product: formatProductBatch(item.product?.name || "-", item.batch?.batchNumber || "-"),
        quantity: `-${item.quantity}`,
        type: item.reference || "Distribusi",
        user: item.actor?.name || "-",
        time: formatTimeOnly(item.createdAt),
      })),
    eligibleBatches: data.enrichedBatches
      .filter((item) => item.currentQuantity > 0)
      .map((item) => ({
        id: item.id,
        label: formatProductBatch(item.product?.name || "-", item.batchNumber),
        currentQuantity: item.currentQuantity,
      })),
    selectOptions: {
      users: data.userRows.map((item) => ({ id: item.id, name: item.name })),
    },
  };
}

export async function getTransactionsPayload(now = new Date()) {
  const data = await getCoreData(now);
  const today = startOfDay(now);
  const todayTransactions = data.enrichedTransactions.filter(
    (item) => item.createdAt >= today,
  );

  const totalCount = data.enrichedTransactions.length;
  const inboundCount = data.enrichedTransactions.filter(
    (item) => item.type === "Barang Masuk",
  ).length;
  const outboundCount = data.enrichedTransactions.filter(
    (item) => item.type === "Barang Keluar",
  ).length;
  const reviewTransactions = data.enrichedTransactions.filter(
    (item) => item.type === "Review",
  );
  const percentage = (value) => (totalCount ? Math.round((value / totalCount) * 100) : 0);

  return {
    metrics: [
      {
        title: "Total Transaksi",
        value: String(todayTransactions.length),
        caption: "Hari ini",
      },
      {
        title: "Barang Masuk",
        value: String(todayTransactions.filter((item) => item.type === "Barang Masuk").length),
        caption: "Transaksi masuk hari ini",
      },
      {
        title: "Barang Keluar",
        value: String(todayTransactions.filter((item) => item.type === "Barang Keluar").length),
        caption: "Transaksi keluar hari ini",
      },
      {
        title: "Perlu Review",
        value: String(reviewTransactions.length),
        caption: "Transaksi bertipe review",
        tone: "info",
      },
    ],
    ledger: data.enrichedTransactions.slice(0, 12).map((item) => ({
      type: item.displayType,
      product: formatProductBatch(item.product?.name || "-", item.batch?.batchNumber || "-"),
      quantity:
        item.type === "Barang Keluar" ? `-${item.quantity}` : `+${item.quantity}`,
      user: item.actor?.name || "-",
      time: formatTimeOnly(item.createdAt),
      note: item.notes || item.reference || "-",
      tone: item.tone,
    })),
    composition: [
      {
        label: "Masuk",
        value: `${percentage(inboundCount)}%`,
        width: `${percentage(inboundCount)}%`,
        tone: "teal",
      },
      {
        label: "Keluar",
        value: `${percentage(outboundCount)}%`,
        width: `${percentage(outboundCount)}%`,
        tone: "blue",
      },
      {
        label: "Review",
        value: `${percentage(reviewTransactions.length)}%`,
        width: `${percentage(reviewTransactions.length)}%`,
        tone: "red",
      },
    ],
    anomalies: reviewTransactions.slice(0, 5).map(
      (item) => `${item.batch?.batchNumber || "-"} | ${item.notes || item.reference || "Perlu ditinjau"}`,
    ),
  };
}

export async function getBatchesPayload(now = new Date()) {
  const data = await getCoreData(now);
  const expiringLessThan30 = data.enrichedBatches.filter(
    (item) => item.currentQuantity > 0 && daysUntil(item.expiryDate, now) <= 30,
  );
  const reviewTransactions = data.enrichedTransactions.filter(
    (item) => item.type === "Review",
  );
  const reviewBatchIds = new Set(reviewTransactions.map((item) => item.batchId));
  const expiryRanges = [
    { label: "0-14 hari", min: 0, max: 14, tone: "red" },
    { label: "15-30 hari", min: 15, max: 30, tone: "amber" },
    { label: "31-60 hari", min: 31, max: 60, tone: "blue" },
  ].map((range) => ({
    ...range,
    count: data.enrichedBatches.filter((item) => {
      const remainingDays = daysUntil(item.expiryDate, now);
      return item.currentQuantity > 0 && remainingDays >= range.min && remainingDays <= range.max;
    }).length,
  }));
  const largestExpiryBand = Math.max(0, ...expiryRanges.map((item) => item.count));

  return {
    metrics: [
      {
        title: "Batch Aktif",
        value: String(data.enrichedBatches.filter((item) => item.currentQuantity > 0).length),
        caption: "Siap diproses",
      },
      {
        title: "Expired < 30 Hari",
        value: String(expiringLessThan30.length),
        caption: "Perlu tindakan",
        tone: "danger",
      },
      {
        title: "Qty Rendah",
        value: String(
          data.enrichedBatches.filter(
            (item) => item.currentQuantity <= Math.max(10, Math.floor(item.initialQuantity * 0.2)),
          ).length,
        ),
        caption: "Di bawah threshold batch",
      },
      {
        title: "Perlu Audit",
        value: String(reviewBatchIds.size),
        caption: "Batch dengan catatan khusus",
      },
    ],
    expiryBands: expiryRanges.map((item) => ({
      label: item.label,
      value: `${item.count} batch`,
      width: `${largestExpiryBand ? Math.round((item.count / largestExpiryBand) * 100) : 0}%`,
      tone: item.tone,
    })),
    urgentNotes: expiringLessThan30.slice(0, 2).map((item) => ({
      text: `${item.batchNumber} | ${item.product?.name || "-"} | ${daysUntil(item.expiryDate, now)} hari | prioritaskan keluar`,
      tone: item.status.tone,
    })),
    statusList: data.enrichedBatches.slice(0, 3).map((item) => ({
      title: item.batchNumber,
      value: item.product?.name || "-",
      meta: `${item.currentQuantity} unit | ${item.status.label}`,
      tone: item.status.tone,
    })),
    auditNotes: reviewTransactions.slice(0, 5).map(
      (item) => `${item.batch?.batchNumber || "-"} | ${item.notes || item.reference || "Perlu ditinjau"}`,
    ),
    rows: data.enrichedBatches.map((item) => ({
      batch: item.batchNumber,
      product: item.product?.name || "-",
      quantity: `${item.currentQuantity} unit`,
      expiry: formatDate(item.expiryDate),
      status: item.status.label,
      tone: item.status.tone,
    })),
  };
}

export async function getUsersPayload(now = new Date()) {
  const data = await getCoreData(now);

  return {
    metrics: [
      {
        title: "Total User",
        value: String(data.userRows.length),
        caption: "Akun aktif",
      },
      {
        title: "Admin Gudang",
        value: String(data.userRows.filter((item) => item.role === "Admin Gudang").length),
        caption: "Akses penuh operasional",
      },
      {
        title: "Operator",
        value: String(data.userRows.filter((item) => item.role === "Operator").length),
        caption: "Input transaksi harian",
      },
      {
        title: "Last Active < 24 Jam",
        value: String(
          data.userRows.filter((item) => {
            if (!item.lastActiveAt) {
              return false;
            }

            return now.getTime() - item.lastActiveAt.getTime() <= 24 * 60 * 60 * 1000;
          }).length,
        ),
        caption: "Aktif hari ini",
      },
    ],
    rows: data.userRows.map((item) => ({
      id: item.id,
      name: item.name,
      email: item.email,
      role: item.role,
      status: item.status,
      lastActive: item.lastActiveAt ? relativeTimeFrom(item.lastActiveAt, now) : "-",
      tone: getStatusTone(item.status),
    })),
    recentActivity: data.enrichedTransactions.slice(0, 5).map((item) => (
      `${item.actor?.name || "Pengguna"} mencatat ${item.type.toLowerCase()} untuk ${item.product?.name || "produk"} (${item.batch?.batchNumber || "-"})`
    )),
  };
}

export async function getSessionProfile(sessionUser) {
  const [row] = await db.select().from(user).where(eq(user.id, sessionUser.id));

  return row
    ? {
        id: row.id,
        name: row.name,
        email: row.email,
        role: row.role,
        status: row.status,
        lastActive: row.lastActiveAt ? relativeTimeFrom(row.lastActiveAt) : "-",
      }
    : null;
}

export async function createProduct(input) {
  const now = new Date();

  const [created] = await db
    .insert(products)
    .values({
      name: input.name,
      sku: input.sku,
      unit: input.unit,
      rackLocation: input.rackLocation,
      minStock: input.minStock,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return created;
}

export async function createStockIn(input) {
  const now = new Date();

  const [createdBatch] = await db
    .insert(batches)
    .values({
      productId: input.productId,
      batchNumber: input.batchNumber,
      initialQuantity: input.quantity,
      currentQuantity: input.quantity,
      expiryDate: new Date(input.expiryDate),
      receivedAt: now,
      qcStatus: input.qcStatus || "released",
      createdByUserId: input.userId,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  const [createdTransaction] = await db
    .insert(transactions)
    .values({
      type: "Barang Masuk",
      quantity: input.quantity,
      batchId: createdBatch.id,
      userId: input.userId,
      notes: input.notes || null,
      reference: input.reference || "Restock",
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return { batch: createdBatch, transaction: createdTransaction };
}

export async function createStockOut(input) {
  const now = new Date();

  const [existingBatch] = await db
    .select()
    .from(batches)
    .where(eq(batches.id, input.batchId));

  if (!existingBatch) {
    throw Object.assign(new Error("Batch tidak ditemukan."), { status: 404 });
  }

  if (existingBatch.currentQuantity < input.quantity) {
    throw Object.assign(new Error("Stok batch tidak mencukupi."), { status: 400 });
  }

  await db
    .update(batches)
    .set({
      currentQuantity: existingBatch.currentQuantity - input.quantity,
      updatedAt: now,
    })
    .where(eq(batches.id, input.batchId));

  const [createdTransaction] = await db
    .insert(transactions)
    .values({
      type: "Barang Keluar",
      quantity: input.quantity,
      batchId: input.batchId,
      userId: input.userId,
      notes: input.notes || null,
      reference: input.reference || input.kind || "Distribusi",
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return createdTransaction;
}
