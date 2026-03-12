export const navItems = [
  { label: "Dashboard", path: "/dashboard" },
  { label: "Produk", path: "/products" },
  { label: "Stok Masuk", path: "/stock-in" },
  { label: "Stok Keluar", path: "/stock-out" },
  { label: "Transaksi", path: "/transactions" },
  { label: "Batch", path: "/batch" },
  { label: "Pengguna", path: "/users" },
];

export const statusCards = [
  { label: "Total Produk", value: "128", hint: "SKU aktif di gudang utama.", tone: "default", trend: "+12 bulan ini" },
  { label: "Batch Aktif", value: "342", hint: "Batch tersedia dan aktif.", tone: "default", trend: "18 batch / 7 hari" },
  { label: "Stok Menipis", value: "14", hint: "Di bawah stok minimum.", tone: "warning", trend: "Naik 3 item" },
  { label: "Akan Kedaluwarsa", value: "9", hint: "Batch 30 hari ke depan.", tone: "danger", trend: "4 batch kritis" },
];

export const lowStockRows = [
  { name: "Paracetamol 500mg", meta: "PRC-500 • Rak A-03", quantity: "18 / 40", status: "Kritis", tone: "warning" },
  { name: "Sarung Tangan Nitril M", meta: "SGN-M • Rak C-11", quantity: "42 / 60", status: "Waspada", tone: "muted" },
  { name: "Infus Set Steril", meta: "INF-SET • Rak B-07", quantity: "9 / 25", status: "Urgent", tone: "danger" },
];

export const quickActions = [
  { title: "Barang Masuk", description: "Tambah batch dan stok.", tone: "primary" },
  { title: "Barang Keluar", description: "Distribusi dan pemakaian.", tone: "default" },
];

export const stockTrend = {
  inboundTotal: 412,
  outboundTotal: 286,
  netTotal: 126,
  peakLabel: "Kam • 76 masuk",
  peakDay: "Puncak: Kamis",
  days: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"],
  inbound: [30, 61, 45, 76, 54, 38, 42],
  outbound: [38, 44, 59, 46, 36, 29, 31],
};

export const expiringBatches = [
  { name: "Amoxicillin Sirup", batch: "AMX-2403A", days: "12 hari", tone: "danger" },
  { name: "Larutan Antiseptik", batch: "LAS-1106C", days: "18 hari", tone: "warning" },
  { name: "Vitamin C 1000mg", batch: "VTC-0909B", days: "24 hari", tone: "default" },
];

export const latestTransactions = [
  { type: "Barang Masuk", product: "Paracetamol 500mg • B-PRC-0311", quantity: "+120 unit", time: "09:12 • 11 Mar", user: "Ayu Rahma", tone: "inbound" },
  { type: "Barang Keluar", product: "Infus Set Steril • B-INF-1102", quantity: "-16 unit", time: "08:45 • 11 Mar", user: "Rizki Adnan", tone: "outbound" },
];

export const productsRows = [
  { name: "Paracetamol 500mg", sku: "PRC-500", unit: "Strip", rack: "A-03", minStock: "40", status: "Menipis", tone: "warning" },
  { name: "Infus Set Steril", sku: "INF-SET", unit: "Pcs", rack: "B-07", minStock: "25", status: "Kritis", tone: "danger" },
  { name: "Sarung Tangan Nitril M", sku: "SGN-M", unit: "Box", rack: "C-11", minStock: "60", status: "Waspada", tone: "warning-soft" },
  { name: "Vitamin C 1000mg", sku: "VTC-1000", unit: "Botol", rack: "D-02", minStock: "30", status: "Aman", tone: "success" },
  { name: "Larutan Antiseptik", sku: "LAS-1106", unit: "Botol", rack: "B-15", minStock: "20", status: "Aman", tone: "success" },
  { name: "Masker Medis 3 Ply", sku: "MM3-2211", unit: "Box", rack: "C-05", minStock: "50", status: "Aman", tone: "success" },
];

export const stockInHistory = [
  { product: "Paracetamol 500mg • B-PRC-0311", quantity: "+120", expiry: "15 Sep 2026", user: "Ayu Rahma", time: "09:12" },
  { product: "Vitamin C 1000mg • B-VTC-0909", quantity: "+80", expiry: "10 Okt 2026", user: "Ayu Rahma", time: "07:34" },
];

export const stockOutHistory = [
  { product: "Infus Set Steril • B-INF-1102", quantity: "-16", type: "Distribusi", user: "Rizki Adnan", time: "08:45" },
  { product: "Sarung Tangan Nitril M • B-SGN-2208", quantity: "-24", type: "Pemakaian", user: "Dina Lestari", time: "08:11" },
];

export const transactionLedger = [
  { type: "Barang Masuk", product: "Paracetamol 500mg • B-PRC-0311", quantity: "+120", user: "Ayu Rahma", time: "09:12", note: "PO-9912", tone: "inbound" },
  { type: "Barang Keluar", product: "Infus Set Steril • B-INF-1102", quantity: "-16", user: "Rizki Adnan", time: "08:45", note: "Klinik A", tone: "outbound" },
  { type: "Barang Keluar", product: "Sarung Tangan Nitril M • B-SGN-2208", quantity: "-24", user: "Dina Lestari", time: "08:11", note: "Pemakaian", tone: "outbound" },
  { type: "Barang Masuk", product: "Vitamin C 1000mg • B-VTC-0909", quantity: "+80", user: "Ayu Rahma", time: "07:34", note: "Restock", tone: "neutral" },
  { type: "Review", product: "B-ANT-2203 • Larutan Antiseptik", quantity: "+/-?", user: "System Check", time: "07:02", note: "Mismatch", tone: "danger" },
];

export const batchRows = [
  { batch: "B-PRC-0311", product: "Paracetamol 500mg", quantity: "120 unit", expiry: "15 Sep 2026", status: "Aktif", tone: "success" },
  { batch: "AMX-2403A", product: "Amoxicillin Sirup", quantity: "48 unit", expiry: "23 Mar 2026", status: "12 hari lagi", tone: "danger" },
  { batch: "LAS-1106C", product: "Larutan Antiseptik", quantity: "32 unit", expiry: "29 Mar 2026", status: "18 hari lagi", tone: "warning" },
];

export const userRows = [
  { name: "Ayu Rahma", email: "ayu.rahma@company.id", role: "Admin Gudang", status: "Aktif", lastActive: "2 mnt lalu", tone: "success" },
  { name: "Rizki Adnan", email: "rizki.adnan@company.id", role: "Operator", status: "Aktif", lastActive: "8 mnt lalu", tone: "success" },
  { name: "Dina Lestari", email: "dina.lestari@company.id", role: "Operator", status: "Idle", lastActive: "1 jam lalu", tone: "warning-soft" },
  { name: "Nadia Putri", email: "nadia.putri@company.id", role: "Supervisor", status: "Aktif", lastActive: "23 mnt lalu", tone: "success" },
];
