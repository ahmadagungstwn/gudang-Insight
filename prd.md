
### Theme

Sistem antarmuka (UI) menggunakan **Dark Mode sebagai default theme**.

---

## 7. Entity Relationship Diagram (ERD)

Diagram ini menggambarkan struktur database dan relasi antar tabel dalam sistem inventaris.

### Table: products

| Field | Type | Key |
|------|------|-----|
| id | int | PK |
| name | string | |
| sku | string | |
| unit | string | |
| rack_location | string | |
| min_stock | int | |

---

### Table: users

| Field | Type | Key |
|------|------|-----|
| id | int | PK |
| name | string | |
| email | string | |
| password | string | |

---

### Table: batches

| Field | Type | Key |
|------|------|-----|
| id | int | PK |
| product_id | int | FK |
| batch_number | string | |
| current_quantity | int | |
| expiry_date | date | |

---

### Table: transactions

| Field | Type | Key |
|------|------|-----|
| id | int | PK |
| type | string | |
| quantity | int | |
| batch_id | int | FK |
| created_at | datetime | |
| notes | string | |
| user_id | int | FK |

---

### Relasi Antar Tabel

- **Products → Batches**  
  Satu produk dapat memiliki banyak batch. *(One-to-Many)*

- **Batches → Transactions**  
  Satu batch dapat memiliki banyak transaksi yang mempengaruhi jumlah stok. *(One-to-Many)*

- **Users → Transactions**  
  Satu pengguna dapat melakukan banyak transaksi. *(One-to-Many)*

---

### Deskripsi Singkat

- **products** menyimpan data utama produk.
- **users** menyimpan data admin yang menggunakan sistem.
- **batches** menyimpan informasi batch untuk setiap produk.
- **transactions** mencatat semua pergerakan stok masuk dan keluar.

## 8. Development Phases

Tahapan pengembangan sistem dari awal hingga deployment.

### Development Flow

1. **Start**

2. **Planning**
   - Analisis kebutuhan sistem
   - Desain database
   - Penyusunan PRD
   - Perancangan arsitektur aplikasi

3. **Development**

   **Frontend Development**
   - UI
   - Dashboard
   - Form produk
   - Form stok masuk
   - Form stok keluar
   - Visualisasi chart

   **Backend Development**
   - API produk
   - API stok masuk
   - API stok keluar
   - Logic stok
   - Validasi data

4. **Integration**
   - Menghubungkan UI dengan API
   - Sinkronisasi data frontend dengan backend
   - Menampilkan data stok real-time

5. **Testing**
   - User Acceptance Testing (UAT)
   - Bug fixing
   - Validasi fitur sesuai PRD

6. **Deployment**
   - Deploy aplikasi ke server
   - Konfigurasi database
   - Monitoring sistem

7. **Selesai**
