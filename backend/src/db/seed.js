import { db } from "./client.js";
import {
  account,
  batches,
  products,
  session,
  transactions,
  user,
  verification,
} from "./schema.js";
import { createAuthUser } from "../lib/auth-user.js";

const baseNow = new Date("2026-03-11T09:30:00+07:00");

function addDays(date, days, hours = 0, minutes = 0) {
  const value = new Date(date);
  value.setDate(value.getDate() + days);
  value.setHours(hours, minutes, 0, 0);
  return value;
}

async function clearData() {
  await db.delete(transactions);
  await db.delete(batches);
  await db.delete(products);
  await db.delete(session);
  await db.delete(account);
  await db.delete(verification);
  await db.delete(user);
}

async function seedUsers() {
  const values = [
    {
      name: "Ayu Rahma",
      email: "ayu.rahma@company.id",
      password: "Gudang123!",
      role: "Admin Gudang",
      status: "Aktif",
      lastActiveAt: addDays(baseNow, 0, 9, 28),
    },
    {
      name: "Rizki Adnan",
      email: "rizki.adnan@company.id",
      password: "Gudang123!",
      role: "Operator",
      status: "Aktif",
      lastActiveAt: addDays(baseNow, 0, 9, 22),
    },
    {
      name: "Dina Lestari",
      email: "dina.lestari@company.id",
      password: "Gudang123!",
      role: "Operator",
      status: "Idle",
      lastActiveAt: addDays(baseNow, 0, 8, 30),
    },
    {
      name: "Nadia Putri",
      email: "nadia.putri@company.id",
      password: "Gudang123!",
      role: "Supervisor",
      status: "Aktif",
      lastActiveAt: addDays(baseNow, 0, 9, 7),
    },
    {
      name: "Fajar Saputra",
      email: "fajar.saputra@company.id",
      password: "Gudang123!",
      role: "Admin Gudang",
      status: "Aktif",
      lastActiveAt: addDays(baseNow, 0, 8, 55),
    },
    {
      name: "Maya Sari",
      email: "maya.sari@company.id",
      password: "Gudang123!",
      role: "Admin Gudang",
      status: "Aktif",
      lastActiveAt: addDays(baseNow, 0, 8, 48),
    },
    {
      name: "Rina Kurnia",
      email: "rina.kurnia@company.id",
      password: "Gudang123!",
      role: "Admin Gudang",
      status: "Aktif",
      lastActiveAt: addDays(baseNow, 0, 8, 42),
    },
    {
      name: "Bagus Pratama",
      email: "bagus.pratama@company.id",
      password: "Gudang123!",
      role: "Admin Gudang",
      status: "Aktif",
      lastActiveAt: addDays(baseNow, 0, 8, 40),
    },
    {
      name: "Wulan Fitri",
      email: "wulan.fitri@company.id",
      password: "Gudang123!",
      role: "Operator",
      status: "Aktif",
      lastActiveAt: addDays(baseNow, 0, 8, 25),
    },
    {
      name: "Kevin Prakoso",
      email: "kevin.prakoso@company.id",
      password: "Gudang123!",
      role: "Operator",
      status: "Aktif",
      lastActiveAt: addDays(baseNow, 0, 8, 12),
    },
    {
      name: "Siti Maulida",
      email: "siti.maulida@company.id",
      password: "Gudang123!",
      role: "Operator",
      status: "Aktif",
      lastActiveAt: addDays(baseNow, 0, 8, 6),
    },
    {
      name: "Yusuf Hidayat",
      email: "yusuf.hidayat@company.id",
      password: "Gudang123!",
      role: "Operator",
      status: "Aktif",
      lastActiveAt: addDays(baseNow, -1, 17, 20),
    },
  ];

  const ids = {};
  for (const item of values) {
    ids[item.email] = await createAuthUser({ ...item, now: baseNow });
  }

  return ids;
}

async function seedProducts() {
  const values = [
    {
      name: "Paracetamol 500mg",
      sku: "PRC-500",
      unit: "Strip",
      rackLocation: "A-03",
      minStock: 40,
    },
    {
      name: "Infus Set Steril",
      sku: "INF-SET",
      unit: "Pcs",
      rackLocation: "B-07",
      minStock: 25,
    },
    {
      name: "Sarung Tangan Nitril M",
      sku: "SGN-M",
      unit: "Box",
      rackLocation: "C-11",
      minStock: 60,
    },
    {
      name: "Vitamin C 1000mg",
      sku: "VTC-1000",
      unit: "Botol",
      rackLocation: "D-02",
      minStock: 30,
    },
    {
      name: "Larutan Antiseptik",
      sku: "LAS-1106",
      unit: "Botol",
      rackLocation: "B-15",
      minStock: 20,
    },
    {
      name: "Amoxicillin Sirup",
      sku: "AMX-2403",
      unit: "Botol",
      rackLocation: "A-07",
      minStock: 18,
    },
    {
      name: "Masker Medis 3 Ply",
      sku: "MM3-2211",
      unit: "Box",
      rackLocation: "C-05",
      minStock: 50,
    },
  ];

  const units = ["Pcs", "Box", "Botol", "Strip"];
  const zones = ["A", "B", "C", "D"];

  for (let index = 1; index <= 121; index += 1) {
    values.push({
      name: `Produk Medis ${String(index).padStart(3, "0")}`,
      sku: `SKU-${String(index).padStart(3, "0")}`,
      unit: units[index % units.length],
      rackLocation: `${zones[index % zones.length]}-${String((index % 18) + 1).padStart(2, "0")}`,
      minStock: 20 + (index % 5) * 10,
    });
  }

  const inserted = await db
    .insert(products)
    .values(
      values.map((item) => ({
        ...item,
        createdAt: baseNow,
        updatedAt: baseNow,
      })),
    )
    .returning();

  const map = {};
  for (const item of inserted) {
    map[item.sku] = item.id;
  }

  return map;
}

async function seedBatches(productIds, userIds) {
  const values = [
    {
      productId: productIds["PRC-500"],
      batchNumber: "B-PRC-0311",
      initialQuantity: 120,
      currentQuantity: 120,
      expiryDate: addDays(baseNow, 188, 0, 0),
      receivedAt: addDays(baseNow, 0, 9, 12),
      qcStatus: "released",
      createdByUserId: userIds["ayu.rahma@company.id"],
    },
    {
      productId: productIds["INF-SET"],
      batchNumber: "B-INF-1102",
      initialQuantity: 25,
      currentQuantity: 9,
      expiryDate: addDays(baseNow, 47, 0, 0),
      receivedAt: addDays(baseNow, -14, 10, 15),
      qcStatus: "released",
      createdByUserId: userIds["rizki.adnan@company.id"],
    },
    {
      productId: productIds["SGN-M"],
      batchNumber: "B-SGN-2208",
      initialQuantity: 66,
      currentQuantity: 42,
      expiryDate: addDays(baseNow, 96, 0, 0),
      receivedAt: addDays(baseNow, -9, 8, 25),
      qcStatus: "released",
      createdByUserId: userIds["dina.lestari@company.id"],
    },
    {
      productId: productIds["VTC-1000"],
      batchNumber: "B-VTC-0909",
      initialQuantity: 80,
      currentQuantity: 80,
      expiryDate: addDays(baseNow, 213, 0, 0),
      receivedAt: addDays(baseNow, 0, 7, 34),
      qcStatus: "released",
      createdByUserId: userIds["ayu.rahma@company.id"],
    },
    {
      productId: productIds["LAS-1106"],
      batchNumber: "LAS-1106C",
      initialQuantity: 40,
      currentQuantity: 32,
      expiryDate: addDays(baseNow, 18, 0, 0),
      receivedAt: addDays(baseNow, -20, 11, 0),
      qcStatus: "pending",
      createdByUserId: userIds["dina.lestari@company.id"],
    },
    {
      productId: productIds["AMX-2403"],
      batchNumber: "AMX-2403A",
      initialQuantity: 64,
      currentQuantity: 48,
      expiryDate: addDays(baseNow, 12, 0, 0),
      receivedAt: addDays(baseNow, -17, 10, 10),
      qcStatus: "released",
      createdByUserId: userIds["nadia.putri@company.id"],
    },
    {
      productId: productIds["MM3-2211"],
      batchNumber: "B-MM3-2211F",
      initialQuantity: 70,
      currentQuantity: 58,
      expiryDate: addDays(baseNow, 132, 0, 0),
      receivedAt: addDays(baseNow, -2, 8, 56),
      qcStatus: "released",
      createdByUserId: userIds["ayu.rahma@company.id"],
    },
    {
      productId: productIds["LAS-1106"],
      batchNumber: "B-ANT-2203",
      initialQuantity: 12,
      currentQuantity: 6,
      expiryDate: addDays(baseNow, 44, 0, 0),
      receivedAt: addDays(baseNow, -30, 9, 45),
      qcStatus: "pending",
      createdByUserId: userIds["nadia.putri@company.id"],
    },
    {
      productId: productIds["SGN-M"],
      batchNumber: "B-SGN-2401",
      initialQuantity: 18,
      currentQuantity: 0,
      expiryDate: addDays(baseNow, 160, 0, 0),
      receivedAt: addDays(baseNow, -1, 8, 10),
      qcStatus: "pending",
      createdByUserId: userIds["dina.lestari@company.id"],
    },
  ];

  const genericSkus = Object.keys(productIds).filter((sku) => sku.startsWith("SKU-"));
  const lowSkus = genericSkus.slice(0, 12);
  const normalSkus = genericSkus.slice(12);
  const createdByIds = [
    userIds["ayu.rahma@company.id"],
    userIds["rizki.adnan@company.id"],
    userIds["dina.lestari@company.id"],
    userIds["nadia.putri@company.id"],
  ];

  lowSkus.forEach((sku, index) => {
    values.push({
      productId: productIds[sku],
      batchNumber: `BG-${sku.slice(4)}-01`,
      initialQuantity: 20 + (index % 4) * 3,
      currentQuantity: 5 + (index % 5) * 2,
      expiryDate: addDays(baseNow, index < 7 ? 5 + index * 2 : 70 + index * 3, 0, 0),
      receivedAt: addDays(baseNow, index < 5 ? 0 : -(index % 3) - 2, 7 + index, 5),
      qcStatus: index === 6 ? "pending" : "released",
      createdByUserId: createdByIds[index % createdByIds.length],
    });
  });

  normalSkus.forEach((sku, index) => {
    const batchCount = index < 104 ? 3 : 2;

    for (let batchIndex = 0; batchIndex < batchCount; batchIndex += 1) {
      values.push({
        productId: productIds[sku],
        batchNumber: `BG-${sku.slice(4)}-${String(batchIndex + 1).padStart(2, "0")}`,
        initialQuantity: 45 + ((index + batchIndex) % 8) * 12,
        currentQuantity: 24 + ((index + batchIndex) % 6) * 11,
        expiryDate: addDays(baseNow, 45 + ((index * 3 + batchIndex * 17) % 220), 0, 0),
        receivedAt: addDays(baseNow, -((index + batchIndex) % 21), 8 + (batchIndex % 5), 10),
        qcStatus: "released",
        createdByUserId: createdByIds[(index + batchIndex) % createdByIds.length],
      });
    }
  });

  const inserted = await db
    .insert(batches)
    .values(
      values.map((item) => ({
        ...item,
        createdAt: item.receivedAt,
        updatedAt: baseNow,
      })),
    )
    .returning();

  const map = {};
  for (const item of inserted) {
    map[item.batchNumber] = item.id;
  }

  return map;
}

async function seedTransactions(batchIds, userIds) {
  const entries = [
    {
      type: "Barang Masuk",
      quantity: 30,
      batchId: batchIds["B-MM3-2211F"],
      userId: userIds["ayu.rahma@company.id"],
      notes: "Restock awal minggu",
      reference: "Restock",
      createdAt: addDays(baseNow, -6, 9, 10),
    },
    {
      type: "Barang Keluar",
      quantity: 38,
      batchId: batchIds["B-SGN-2208"],
      userId: userIds["dina.lestari@company.id"],
      notes: "Distribusi poli umum",
      reference: "Distribusi",
      createdAt: addDays(baseNow, -6, 14, 5),
    },
    {
      type: "Barang Masuk",
      quantity: 61,
      batchId: batchIds["B-PRC-0311"],
      userId: userIds["ayu.rahma@company.id"],
      notes: "Pengiriman supplier gelombang 1",
      reference: "PO-9901",
      createdAt: addDays(baseNow, -5, 8, 45),
    },
    {
      type: "Barang Keluar",
      quantity: 44,
      batchId: batchIds["B-INF-1102"],
      userId: userIds["rizki.adnan@company.id"],
      notes: "Distribusi klinik satelit",
      reference: "Distribusi",
      createdAt: addDays(baseNow, -5, 15, 10),
    },
    {
      type: "Barang Masuk",
      quantity: 45,
      batchId: batchIds["B-VTC-0909"],
      userId: userIds["ayu.rahma@company.id"],
      notes: "Restock vitamin",
      reference: "Restock",
      createdAt: addDays(baseNow, -4, 7, 18),
    },
    {
      type: "Barang Keluar",
      quantity: 59,
      batchId: batchIds["B-SGN-2208"],
      userId: userIds["dina.lestari@company.id"],
      notes: "Pemakaian ruang tindakan",
      reference: "Pemakaian",
      createdAt: addDays(baseNow, -4, 14, 0),
    },
    {
      type: "Barang Masuk",
      quantity: 76,
      batchId: batchIds["B-PRC-0311"],
      userId: userIds["ayu.rahma@company.id"],
      notes: "Restock paracetamol batch tambahan",
      reference: "PO-9912",
      createdAt: addDays(baseNow, -3, 9, 12),
    },
    {
      type: "Barang Keluar",
      quantity: 46,
      batchId: batchIds["AMX-2403A"],
      userId: userIds["rizki.adnan@company.id"],
      notes: "Distribusi prioritas batch hampir expired",
      reference: "Distribusi",
      createdAt: addDays(baseNow, -3, 16, 10),
    },
    {
      type: "Barang Masuk",
      quantity: 54,
      batchId: batchIds["B-MM3-2211F"],
      userId: userIds["ayu.rahma@company.id"],
      notes: "Top up stok masker",
      reference: "Restock",
      createdAt: addDays(baseNow, -2, 10, 6),
    },
    {
      type: "Barang Keluar",
      quantity: 36,
      batchId: batchIds["LAS-1106C"],
      userId: userIds["dina.lestari@company.id"],
      notes: "Distribusi antiseptik ke poliklinik",
      reference: "Distribusi",
      createdAt: addDays(baseNow, -2, 15, 20),
    },
    {
      type: "Barang Masuk",
      quantity: 38,
      batchId: batchIds["B-VTC-0909"],
      userId: userIds["ayu.rahma@company.id"],
      notes: "Tambahan vitamin akhir pekan",
      reference: "Restock",
      createdAt: addDays(baseNow, -1, 8, 0),
    },
    {
      type: "Barang Keluar",
      quantity: 29,
      batchId: batchIds["B-INF-1102"],
      userId: userIds["rizki.adnan@company.id"],
      notes: "Distribusi IGD",
      reference: "Distribusi",
      createdAt: addDays(baseNow, -1, 13, 44),
    },
    {
      type: "Review",
      quantity: 0,
      batchId: batchIds["B-ANT-2203"],
      userId: userIds["nadia.putri@company.id"],
      notes: "Mismatch",
      reference: "Audit",
      createdAt: addDays(baseNow, -1, 7, 2),
    },
    {
      type: "Barang Masuk",
      quantity: 120,
      batchId: batchIds["B-PRC-0311"],
      userId: userIds["ayu.rahma@company.id"],
      notes: "PO-9912",
      reference: "PO-9912",
      createdAt: addDays(baseNow, 0, 9, 12),
    },
    {
      type: "Barang Keluar",
      quantity: 16,
      batchId: batchIds["B-INF-1102"],
      userId: userIds["rizki.adnan@company.id"],
      notes: "Klinik A",
      reference: "Distribusi",
      createdAt: addDays(baseNow, 0, 8, 45),
    },
    {
      type: "Barang Keluar",
      quantity: 24,
      batchId: batchIds["B-SGN-2208"],
      userId: userIds["dina.lestari@company.id"],
      notes: "Pemakaian",
      reference: "Pemakaian",
      createdAt: addDays(baseNow, 0, 8, 11),
    },
    {
      type: "Barang Masuk",
      quantity: 80,
      batchId: batchIds["B-VTC-0909"],
      userId: userIds["ayu.rahma@company.id"],
      notes: "Restock",
      reference: "Restock",
      createdAt: addDays(baseNow, 0, 7, 34),
    },
  ];

  const genericBatchNumbers = Object.keys(batchIds)
    .filter((item) => item.startsWith("BG-"))
    .sort();

  for (let index = 0; index < 16; index += 1) {
    entries.push({
      type: "Barang Masuk",
      quantity: 14 + (index % 5) * 6,
      batchId: batchIds[genericBatchNumbers[index]],
      userId:
        index % 2 === 0
          ? userIds["ayu.rahma@company.id"]
          : userIds["maya.sari@company.id"],
      notes: "Penerimaan tambahan shift pagi",
      reference: "Restock",
      createdAt: addDays(baseNow, 0, 6 + Math.floor(index / 3), (index * 7) % 60),
    });
  }

  for (let index = 0; index < 9; index += 1) {
    entries.push({
      type: "Barang Keluar",
      quantity: 6 + (index % 4) * 5,
      batchId: batchIds[genericBatchNumbers[20 + index]],
      userId:
        index % 2 === 0
          ? userIds["rizki.adnan@company.id"]
          : userIds["kevin.prakoso@company.id"],
      notes: "Distribusi operasional harian",
      reference: index % 3 === 0 ? "Distribusi" : "Pemakaian",
      createdAt: addDays(baseNow, 0, 10 + Math.floor(index / 2), (index * 9) % 60),
    });
  }

  await db.insert(transactions).values(
    entries.map((entry) => ({
      ...entry,
      updatedAt: entry.createdAt,
    })),
  );
}

async function main() {
  await clearData();
  const userIds = await seedUsers();
  const productIds = await seedProducts();
  const batchIds = await seedBatches(productIds, userIds);
  await seedTransactions(batchIds, userIds);

  console.log("Seed completed.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => process.exit());
