---
name: Gudang Insight
description: Sistem visual operasional untuk inventaris, batch, dan ledger transaksi.
colors:
  dark-canvas: "#0b1014"
  dark-surface: "#11181e"
  dark-surface-subtle: "#141d23"
  dark-surface-raised: "#18232b"
  dark-border: "#293740"
  dark-border-strong: "#3b4c57"
  dark-text: "#edf2f4"
  dark-text-strong: "#f8fafb"
  dark-text-muted: "#a8b4bb"
  dark-text-subtle: "#83939d"
  dark-accent: "#21b8aa"
  dark-accent-strong: "#51cec1"
  dark-accent-contrast: "#07110f"
  dark-status-success: "#4cc28b"
  dark-status-warning: "#f0b454"
  dark-status-danger: "#f07b83"
  dark-status-info: "#77a4f5"
  light-canvas: "#f2f5f6"
  light-surface: "#ffffff"
  light-surface-subtle: "#f7f9fa"
  light-surface-raised: "#e9eef0"
  light-border: "#d7dfe3"
  light-border-strong: "#b9c6cc"
  light-text: "#172229"
  light-text-strong: "#10181d"
  light-text-muted: "#56666f"
  light-text-subtle: "#6e7e87"
  light-accent: "#0f7f76"
  light-accent-strong: "#0b665f"
  light-accent-contrast: "#ffffff"
  light-status-success: "#197a52"
  light-status-warning: "#995c07"
  light-status-danger: "#b53f49"
  light-status-info: "#345fc4"
typography:
  headline:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(1.5rem, 2.4vw, 2rem)"
    fontWeight: 720
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  title:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.35
  body:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 650
    lineHeight: 1.35
    letterSpacing: "0.01em"
rounded:
  xs: "4px"
  sm: "6px"
  md: "10px"
  lg: "12px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.dark-accent}"
    textColor: "{colors.dark-accent-contrast}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.dark-surface-raised}"
    textColor: "{colors.dark-text}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
    height: "44px"
  input:
    backgroundColor: "{colors.dark-surface}"
    textColor: "{colors.dark-text}"
    rounded: "{rounded.sm}"
    padding: "10px 12px"
    height: "44px"
---

# Design System: Gudang Insight

## Overview

**Creative North Star: "The Warehouse Ledger"**

Gudang Insight terasa seperti buku kendali gudang yang dibuat digital: terstruktur, mudah dipindai, dan jujur terhadap kepadatan data. Identitas hidup melalui ritme baris, label yang spesifik, angka yang tegas, serta aksen teal yang dipakai untuk fokus dan tindakan utama.

Antarmuka adalah produk Operate. Ekspresi visual tidak boleh mengalahkan status, data, atau affordance yang familiar. Dark mode cocok untuk sesi pemantauan berkepanjangan; light mode tetap bersih untuk lingkungan gudang yang terang.

**Key Characteristics:**

- Ledger-like rows dan grouping berbasis hairline, bukan kumpulan kartu.
- Satu aksen teal; hijau, amber, merah, dan biru hanya untuk status semantik.
- Bentuk kompak dengan radius kecil dan shadow hanya saat elevasi benar-benar dibutuhkan.
- Gerak terbatas pada feedback state, drawer, modal, dan pergantian tema.

## Colors

Palet memakai graphite dingin untuk mode gelap dan abu kebiruan untuk mode terang. Teal adalah warna tindakan dan fokus, bukan dekorasi.

### Primary

- **Operational Teal:** tindakan utama, fokus, pilihan aktif, dan indikator inbound.
- **Deep Teal:** hover dan teks teal di permukaan terang.

### Secondary

- **Status Green:** kondisi aman dan keberhasilan.
- **Status Amber:** risiko yang membutuhkan perhatian.
- **Status Red:** kondisi kritis, outbound, dan error.
- **Status Blue:** informasi netral yang benar-benar perlu dibedakan.

### Neutral

- **Graphite Canvas / Surface / Raised:** hierarki permukaan dark mode.
- **Cool Canvas / White Surface:** hierarki permukaan light mode.
- **Steel Border:** pemisah antarkelompok dan kontrol.

**The Functional Color Rule.** Warna harus menjelaskan tindakan, fokus, arah mutasi, atau tingkat risiko. Jangan gunakan warna sebagai ornamen.

## Typography

**Display Font:** system UI workhorse stack  
**Body Font:** system UI workhorse stack

**Character:** tegas, familier, dan cepat dirender. Angka memakai tabular figures agar kolom dan metrik stabil saat berubah.

### Hierarchy

- **Headline:** judul halaman saja, maksimum dua baris pada mobile.
- **Title:** judul panel, section, dan modal.
- **Body:** copy operasional dan cell tabel dengan measure terkontrol.
- **Label:** label field, metadata, dan header kolom. Uppercase hanya untuk header data yang singkat, bukan eyebrow dekoratif.

**The One H1 Rule.** Setiap route memiliki satu H1; section berikutnya turun secara berurutan ke H2.

## Layout

Desktop memakai sidebar tetap selebar 240px dan main canvas fleksibel dengan `min-width: 0`. Konten dibatasi sekitar 1440px dan mengikuti grid 12 kolom secara konseptual. Dashboard memprioritaskan exception queue dan tindakan, sedangkan halaman daftar memberi lebar utama pada tabel.

Di bawah 960px sidebar berubah menjadi drawer di atas app bar. Multi-column content menjadi satu kolom. Tabel memiliki wrapper scroll yang jelas pada tablet dan berubah menjadi row cards berlabel pada mobile bila kolom tidak dapat dipertahankan. Breakpoint utama: 640px, 768px, 960px, 1200px, dan 1440px.

## Elevation & Depth

Sistem flat secara default. Border dan perbedaan tonal memisahkan kelompok. Shadow lembut hanya digunakan untuk drawer, modal, popover, dan header sticky yang melewati konten.

**The Flat-By-Default Rule.** Surface biasa tidak menerima shadow. Jika border dan tonal layer sudah cukup, jangan tambahkan elevasi.

## Shapes

Kontrol menggunakan radius 6px, container 10-12px, dan pill hanya untuk filter singkat atau status. Modal tidak melebihi radius 12px. Lingkaran dipakai hanya untuk avatar atau indikator yang secara semantik berbentuk titik.

## Components

### Buttons

- **Shape:** kompak dan tegas (6px), tinggi minimum 44px.
- **Primary:** teal solid dengan teks graphite.
- **Secondary:** surface tonal dengan border satu piksel.
- **Hover / Focus:** perubahan tonal ringan dan ring fokus dua lapis yang terlihat.
- **Disabled:** tetap terbaca, tidak menerima hover, dan memakai `cursor: not-allowed`.

### Chips

- **Style:** pill hanya untuk filter; unselected datar dengan border, selected memakai tint teal dan indikator state selain warna melalui `aria-pressed`.

### Cards / Containers

- **Corner Style:** 10-12px.
- **Background:** surface semantik sesuai mode.
- **Shadow Strategy:** tanpa shadow pada keadaan normal.
- **Border:** satu piksel untuk panel yang memang membutuhkan containment.

### Inputs / Fields

- **Style:** label di atas, tinggi 44px, border jelas, placeholder tetap AA.
- **Focus:** border teal dan ring kontras.
- **Error / Disabled:** pesan dekat field atau grup; nilai pengguna tetap dipertahankan.

### Navigation

Navigasi dikelompokkan berdasarkan pekerjaan. Item aktif menggunakan teal secara restriktif dan `aria-current`; drawer mobile memiliki tombol tutup, backdrop, serta scroll lock.

### Data Table

Header kolom sticky bila tabel panjang. Angka rata kanan saat relevan, nama produk menjadi informasi primer, dan status selalu memiliki teks. Pagination menggunakan Bahasa Indonesia dan target sentuh minimum 44px.

## Do's and Don'ts

### Do:

- **Do** letakkan risiko dan tindakan berikutnya sebelum statistik pendukung.
- **Do** gunakan baris, divider, dan whitespace untuk grouping data.
- **Do** pertahankan istilah produk, route, field, dan status yang berasal dari API.
- **Do** uji setiap halaman pada 390px, 768px, 1024px, dan 1440px.

### Don't:

- **Don't** membuat setiap metrik, catatan, dan list item menjadi kartu berelevasi.
- **Don't** menggunakan gradient teal-biru, glow, glassmorphism, atau radius besar sebagai identitas.
- **Don't** menambahkan ikon, badge, statistik, atau copy yang tidak membawa informasi nyata.
- **Don't** menyembunyikan overflow untuk menutupi layout yang lebih lebar dari viewport.
