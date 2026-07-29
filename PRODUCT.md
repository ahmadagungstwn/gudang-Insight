# Product Context: Gudang Insight

## Produk

Gudang Insight adalah aplikasi web internal untuk mengelola inventaris medis berbasis produk, batch, tanggal kedaluwarsa, dan ledger transaksi. Produk ini bukan situs pemasaran atau SaaS publik; antarmuka utamanya adalah workspace operasional yang dipakai berulang sepanjang hari.

Konteks ini disimpulkan dari route, kontrak API, skema data, seed, layanan inventaris, dan copy yang sudah ada di codebase. Redesign tidak menambahkan kapabilitas atau klaim produk baru.

## Pengguna

- **Admin Gudang** memantau risiko, mengelola katalog, batch, transaksi, dan akun pengguna.
- **Operator** mencatat penerimaan dan distribusi stok harian.
- **Supervisor** meninjau aktivitas, approval tertentu, dan audit transaksi.

Role tersebut berasal dari data dan UI yang sudah ada. Implementasi saat ini hanya memeriksa sesi pada API dan route frontend; pembatasan endpoint per role belum diterapkan dan sengaja tidak diubah dalam pekerjaan visual ini.

## Tujuan Utama

Membantu tim gudang menjawab tiga pertanyaan dengan cepat:

1. Risiko stok atau expiry apa yang memerlukan tindakan sekarang?
2. Bagaimana mencatat stok masuk atau keluar pada batch yang benar?
3. Siapa melakukan mutasi, kapan terjadi, dan bagaimana riwayatnya dapat ditelusuri?

## Alur Inti

1. Pengguna masuk dengan akun internal.
2. Dashboard menampilkan kondisi stok, risiko, tren, dan aktivitas penting.
3. Operator mencatat stok masuk lengkap dengan produk, batch, jumlah, expiry, pengguna, catatan, dan status QC.
4. Operator mencatat stok keluar dari batch tertentu lengkap dengan tipe transaksi dan penanggung jawab.
5. Tim meninjau katalog produk, daftar batch, ledger transaksi, dan pengguna sesuai kebutuhan.

## Route dan Tujuan Halaman

| Route | Tujuan | Tindakan utama |
| --- | --- | --- |
| `/login` | Masuk ke workspace internal | Autentikasi |
| `/dashboard` | Memahami risiko dan aktivitas gudang | Menindaklanjuti stok masuk/keluar |
| `/products` | Meninjau SKU, unit, rak, dan ambang minimum | Menambah produk |
| `/stock-in` | Mencatat penerimaan stok per batch | Catat stok masuk |
| `/stock-out` | Mencatat distribusi atau pemakaian batch | Proses stok keluar |
| `/transactions` | Menelusuri ledger mutasi | Memfilter dan memuat ulang data |
| `/batch` | Meninjau kuantitas, QC, dan expiry batch | Memuat ulang data |
| `/users` | Meninjau akun, peran, dan aktivitas | Menambah pengguna |

## Batasan Implementasi

- Pertahankan route, API contract, database schema, autentikasi, state, validasi, dan business logic.
- Jangan menambahkan data demo, statistik, testimonial, atau klaim yang tidak berasal dari sistem.
- Jangan mengganti library utama atau menambah dependency hanya untuk presentasi.
- Gunakan istilah yang sudah hidup di produk dan API.
- Semua perubahan harus tetap dapat digunakan pada layar 320px hingga desktop besar.

## Identitas

- Nama: **Gudang Insight**
- Karakter: tenang, presisi, padat, dan dapat diaudit.
- Aksen: teal yang sudah ada, digunakan secara fungsional untuk tindakan dan fokus.
- Mode: light dan dark tetap dipertahankan mengikuti perilaku tema yang sudah ada.

## Prinsip Pengalaman

- Dahulukan risiko dan tindakan dibanding dekorasi atau statistik pelengkap.
- Gunakan hierarki berbasis baris, divider, alignment, dan whitespace agar data cepat dipindai.
- Status selalu dinyatakan dengan teks; warna hanya memperkuat makna.
- Form mempertahankan nilai pengguna saat gagal dan menjelaskan kesalahan secara spesifik.
- Navigasi dikelompokkan berdasarkan pekerjaan, dengan route aktif yang jelas.
- Tabel tetap semantik pada desktop dan berubah menjadi baris berlabel pada mobile.
- Target interaktif minimum 44px dan fokus keyboard harus terlihat.
