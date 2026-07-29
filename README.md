# Gudang Insight 📦

**Gudang Insight** adalah Sistem Informasi Inventaris & Manajemen Gudang Operasional berbasis Web. Aplikasi ini dirancang dengan standar antarmuka kelas industri (*Taste & Impeccable Design*) untuk memantau kesehatan stok, pelacakan tanggal kadaluarsa batch (*batch expiry tracking*), pergerakan barang masuk/keluar (*Stock In/Out*), serta audit log transaksi secara real-time.

---

## 🚀 Fitur Utama

- **Operational Dashboard**: Pantau statistik utama, peringatan stok minimum, batch mendekati expired, dan tren pergerakan stok 7 hari terakhir.
- **Master Data Produk**: Kelola katalog produk, SKU unik, unit kemasan, lokasi rak simpan, dan ambang *min_stock*.
- **Manajemen Stok Masuk (Stock In)**: Catat penerimaan batch baru, penetapan tanggal kadaluarsa (*expiry date*), penanggung jawab, dan status *Quality Control (QC)*.
- **Manajemen Stok Keluar (Stock Out)**: Pengeluaran stok berdasarkan aturan FIFO/Expiry dengan validasi kuantitas batch aktif.
- **Audit Log Transaksi**: Catatan riwayat lengkap pergerakan stok masuk dan keluar beserta timestamp dan penanggung jawab.
- **Batch & User Management**: Pengawasan status batch aktif vs expired serta pengelolaan peran (*role*) dan akun operator internal.
- **Industrial Design System**: Antarmuka responsif (Support Desktop & Mobile Drawer) dengan skema warna Slate/Zinc ber-kontras tinggi, bebas *AI slop/generic templates*.

---

## 🛠️ Teknologi yang Digunakan

### **Frontend**
- **Framework**: React 19 + Vite 7
- **Routing**: React Router v7
- **Styling**: Industrial CSS Design Tokens (`styles.css`), Styled-Components
- **Icons & Visuals**: Inline SVG, CSS Micro-interactions, Recharts Trend Visualizer
- **HTTP Client**: Axios

### **Backend**
- **Runtime & Server**: Node.js + Express.js v5
- **ORM & Database**: Drizzle ORM + Better-SQLite3
- **Authentication & Validation**: Better-Auth + Zod Schema Validation

---

## 📂 Struktur Proyek

```text
gudang/
├── backend/                # Server API Node.js + Express + Drizzle ORM
│   ├── src/
│   │   ├── db/             # Schema Drizzle, seeders, & migrasi SQLite
│   │   ├── routes/         # Controller & Endpoint API (/api/products, /api/stock-in, etc)
│   │   └── server.js       # Entry point Express backend
│   └── package.json
├── frontend/               # Single Page Application React + Vite
│   ├── src/
│   │   ├── auth/           # Context & Provider Auth
│   │   ├── components/     # Komponen UI Reusable (Table, Modal, PageHeader, StatCard)
│   │   ├── pages/          # Halaman utama (Dashboard, Products, StockIn, Transactions, etc)
│   │   └── styles.css      # Design System Tokens & Global Layout Styles
│   └── package.json
├── prd.md                  # Product Requirement Document & ERD Database
├── .gitignore              # Git Ignore configuration
└── README.md               # Dokumentasi proyek
```

---

## ⚙️ Panduan Menjalankan Aplikasi

### 1. Prasyarat
Pastikan komputer Anda sudah terinstal:
- **Node.js** (Versi 18+ disarankan)
- **npm** (Versi 9+)

### 2. Instalasi Dependensi
Jalankan perintah instalasi paket untuk modul frontend dan backend:

```bash
# Instalasi dependensi backend
cd backend
npm install

# Instalasi dependensi frontend
cd ../frontend
npm install
```

### 3. Menjalankan Server Backend
```bash
cd backend
npm run dev
```
*Server backend akan berjalan di `http://localhost:3005` (atau port yang dikonfigurasi melalui `PORT`).*

### 4. Menjalankan Server Frontend
Buka terminal baru:
```bash
cd frontend
npm run dev
```
*Akses aplikasi melalui browser di `http://localhost:5173`.*

---

## Menyiapkan Admin Awal

Database baru tidak berisi akun atau data contoh. Salin `backend/.env.example` menjadi
`backend/.env`, isi `INITIAL_ADMIN_NAME`, `INITIAL_ADMIN_EMAIL`, dan
`INITIAL_ADMIN_PASSWORD`, lalu jalankan:

```bash
cd backend
npm run db:bootstrap-admin
```

Perintah tersebut hanya membuat admin pertama ketika tabel pengguna masih kosong.

---

## 📝 Lisensi
Proyek ini dibuat untuk kebutuhan manajemen inventaris operasional internal.
