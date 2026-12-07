# Dompi Design System
**Version:** 2.0
**Product:** `dompi.` — Asisten Cerdas Pencatat Keuangan Pribadi
**Design direction:** Modern · Friendly · Minimal · Trustworthy
**Tagline:** Catat duit tanpa drama.

---

## 1. Brand Foundation

### Brand Idea
`dompi.` membantu pengguna mencatat, memahami, dan mengelola keuangan sehari-hari lewat chat maupun antarmuka web yang tenang—tanpa membuat urusan finansial terasa rumit atau mengintimidasi.

### Brand Attributes
- **Clear:** Informasi keuangan dan saldo langsung mudah dipindai.
- **Trustworthy:** Angka, status, privasi tanpa login bank, dan aksi disajikan secara konsisten.
- **Friendly:** Bahasa Indonesia sehari-hari yang santai (`kamu`), hangat, dan tidak menghakimi.
- **Focused:** Mengutamakan hal penting (catat cepat, saldo dompet, arus kas), menghindari dekorasi berlebihan.
- **Practical:** Setiap layar dan chat membantu pengguna langsung mengambil tindakan.

### Voice & Tone
Gunakan Bahasa Indonesia yang ringkas, hangat, dan langsung dengan sapaan `kamu`.

| Do | Avoid |
|---|---|
| “Pengeluaran bulan ini” | “Analisis eksistensi finansial Anda” |
| “Transaksi berhasil disimpan” | “Yeayyy uangmu tercatat!!!” |
| “Belum ada transaksi” | “Data tidak ditemukan!!!” |
| “Coba catat jajan pertamamu” | “Anda wajib memasukkan data” |

Gunakan nada positif dan netral. Jangan mempermalukan pengguna karena pengeluaran tinggi atau saldo rendah.

---

## 2. Logo & Identity

### Primary Wordmark
- Tulis nama brand sebagai **`dompi.`** dengan huruf kecil.
- Gunakan sans-serif geometris (`Manrope`) dengan bobot `700` (Bold) atau `600` (SemiBold) dan letter-spacing `-0.03em`.
- Jaga jarak dan proporsi yang konsisten.
- Jangan menambahkan efek bevel, gradient mencolok, atau shadow berat.

### App Icon (Monogram `D`)
Konsep utama: monogram **D** yang sederhana dan mudah dikenali.
- Bentuk dasar: *rounded square* (`radius.md` / proporsional `28%` dari ukuran sisi).
- Latar: **Deep Navy** (`#172033`).
- Simbol **D**: **Mint** (`#35C9A5`).
- Pastikan tetap terbaca jelas pada ukuran `16–24 px` (favicon, mobile bar, tab browser).

### Clear Space & Logo Misuse
- Sisakan ruang kosong minimal sebesar setengah tinggi simbol `D` (idealnya 1× tinggi simbol) di semua sisi logo.
- Jangan mengubah rasio logo, memakai warna di luar palet tanpa alasan, menambahkan outline/glow dekoratif, atau menempatkan logo pada latar berkontras rendah.

---

## 3. Color System

Warna utama `dompi.` adalah **Deep Navy** dan **Mint**. Navy membangun kepercayaan dan kestabilan; Mint menjadi aksen segar untuk aksi utama dan penanda aktif.

### Brand Colors
| Token | Hex | Usage |
|---|---|---|
| `brand.navy` | `#172033` | Identitas utama, heading, sidebar/dark surface, teks di atas Mint |
| `brand.mint` | `#35C9A5` | Primary action (CTA button), active highlight, simbol monogram `D` |
| `brand.mint-dark` | `#168B70` | Mint untuk teks atau elemen kontras di atas background terang |
| `brand.blue` | `#5B8DEF` | Informasi dan data sekunder |
| `brand.lavender` | `#9B8AFB` | Aksen kategori |

### Neutral Colors (Light Mode)
| Token | Hex | Usage |
|---|---|---|
| `neutral.950` | `#172033` | Teks utama |
| `neutral.800` | `#303B4F` | Teks sekunder kuat |
| `neutral.600` | `#697386` | Teks sekunder |
| `neutral.400` | `#AAB2C0` | Placeholder, ikon nonaktif |
| `neutral.300` | `#D9DEE7` | Border kuat |
| `neutral.200` | `#E8EBF1` | Border default & divider |
| `neutral.100` | `#F5F7FA` | Background halaman / sekunder |
| `neutral.0` | `#FFFFFF` | Surface kartu utama |

### Dark Mode Surfaces (Deep Navy Obsidian)
| Token | Hex | Usage |
|---|---|---|
| `dark.canvas` | `#0B111E` | Background kanvas utama |
| `dark.surface` | `#121A2B` | Surface kartu & panel utama |
| `dark.elevated` | `#172033` | Elevated tile, input field, bubble aktif |
| `dark.border` | `#23304A` | Border & divider |
| `dark.border-strong` | `#2E3E5E` | Border hover/aktif |
| `dark.text-primary` | `#F1F5F9` | Teks utama |
| `dark.text-secondary` | `#94A3B8` | Teks sekunder |
| `dark.text-muted` | `#64748B` | Placeholder & metadata |

### Semantic Colors
| Token | Light | Dark | Usage |
|---|---|---|---|
| `success` | `#16845B` on `#E5F5ED` | `#35C9A5` on `#132D28` | Berhasil, pemasukan, surplus |
| `danger` | `#D94B4B` on `#FCECEC` | `#F87171` on `#321B22` | Error, pengeluaran/defisit bila perlu |
| `warning` | `#A96B12` on `#FFF3D9` | `#FBBF24` on `#2F2614` | Peringatan, mendekati batas |
| `info` | `#356BCB` on `#EAF1FF` | `#60A5FA` on `#172540` | Informasi, status netral aktif |

### Color Usage Rules
- **Mint adalah aksen dan warna aksi utama**, bukan warna untuk semua elemen.
- Gunakan teks **Deep Navy (`#172033`)** di atas background **Mint (`#35C9A5`)** agar kontras tetap memenuhi WCAG AA/AAA.
- Jangan mengandalkan warna saja untuk pemasukan/pengeluaran/status—selalu sertakan tanda (`+`/`−`), label, dan ikon.
- **Distribusi yang disarankan:** 60% neutral surfaces · 25% Deep Navy & teks · 10% Mint · 5% semantic & category accents.

---

## 4. Typography

### Font Family
- **Primary (`--font-heading`):** `Manrope` — headings, brand wordmark `dompi.`, nominal saldo, KPI, dan angka tabular.
- **Secondary (`--font-body`):** `DM Sans` — body text, percakapan chat, label, form, dan tabel.
- Fallback: `system-ui, sans-serif`.

### Type Scale
| Token | Size / Line Height | Weight | Usage |
|---|---|---|---|
| `display` | `36 / 44 px` | `700` | Hero balance / Landing headline |
| `h1` | `30 / 38 px` | `700` | Page title |
| `h2` | `24 / 32 px` | `700` | Section title |
| `h3` | `20 / 28 px` | `600` | Card title |
| `h4` | `16 / 24 px` | `600` | Component heading |
| `body-lg` | `16 / 24 px` | `400` | Important body / subheadline |
| `body` | `14 / 22 px` | `400` | Default body & chat bubble |
| `body-sm` | `13 / 20 px` | `400` | Supporting text |
| `caption` | `12 / 16 px` | `500` | Metadata & timestamps |
| `overline` | `11 / 16 px` | `600` | Small category label |

### Typography Rules
- Gunakan *sentence case*, bukan ALL CAPS untuk heading.
- Wajib aktifkan `tabular-nums` (`font-variant-numeric: tabular-nums`) untuk seluruh nominal Rupiah, persentase, dan angka statistik.
- Format mata uang mengikuti **EYD / PUEBI**: `Rp1.250.000` (tanpa spasi dan tanpa titik setelah `Rp`), negatif `−Rp250.000`, persen `12,5%`, tanggal `2 Des 2026`.

---

## 5. Spacing, Shape & Elevation

### Spacing (4 px Base Grid)
`4px` (`space.1`) · `8px` (`space.2`) · `12px` (`space.3`) · `16px` (`space.4`) · `20px` (`space.5`) · `24px` (`space.6`) · `32px` (`space.8`) · `40px` (`space.10`) · `48px` (`space.12`) · `64px` (`space.16`).

- Desktop content max width: `1440 px` (padding `32 px`; tablet `24 px`; mobile `16 px`).
- Desktop sidebar: `248 px` expanded / `76 px` collapsed (atau rail navigasi ramping + bottom bar di mobile `< 1024px`).

### Radius & Borders
- `radius.sm`: `6 px` (tag/badge kecil)
- `radius.md`: `10 px` (input, tombol)
- `radius.lg`: `14 px` (card standar)
- `radius.xl`: `20 px` (feature card, dialog)
- `radius.2xl`: `24 px` (hero surface)
- `radius.full`: `999 px` (pill CTA, avatar)
- Border default Light: `1px solid #E8EBF1` (strong: `#D9DEE7`); Dark: `1px solid #23304A`.
- Focus state: `2px` Mint (`#35C9A5`) focus ring.

### Shadows
Gunakan shadow tipis dan terukur (hindari drop shadow tebal atau glow berlebihan):
- `shadow.sm`: `0 1px 2px rgba(23, 32, 51, 0.06)`
- `shadow.md`: `0 4px 12px rgba(23, 32, 51, 0.08)`
- `shadow.lg`: `0 12px 32px rgba(23, 32, 51, 0.12)`

---

## 6. Iconography, Mascot & Component Rules

- **Icons:** Lucide outline konsisten (`16`, `20`, `24 px`, stroke `1.75–2 px`).
- **Mascot:** Maskot karakter dompet 2D (ramah, tenang, menyemangati) digunakan terbatas di *empty state*, *onboarding*, dan *lightweight success moments*—tidak menumpuk di setiap kartu metrik.
- **Buttons:**
  - **Primary:** Mint `#35C9A5` background, Deep Navy `#172033` text (Small `32 px`, Medium `40 px`, Large `48 px`).
  - **Secondary:** White (`#FFFFFF`) / Dark Surface (`#172033`) dengan border netral.
  - **Tertiary:** Transparent dengan teks Navy / Light text.
  - **Danger:** Soft danger background atau teks `#D94B4B`.
- **Dompi-Specific Patterns:**
  - **Dompi Chat (`/chat`):** Composer chat + contoh perintah cepat + *Parsed Ledger Card* (menampilkan beberapa item transaksi yang terpecah dari satu pesan) + tombol aksi langsung (`Batalkan (Undo)` & `Buka di Transaksi`).
  - **Multi-Dompet (`/dompet`):** Kartu saldo utama Deep Navy (`#172033`) dengan *stacked peek* Mint (`#35C9A5`), pemisahan jelas Cash / Bank / e-Wallet / Investasi, dan form transfer antar-dompet yang tidak mengacaukan total pengeluaran.
  - **Telegram Sync (`@dompi25_bot`):** Badge status koneksi (`Tersambung` / `Belum Terhubung`) dan pesan privasi bahwa Dompi tidak pernah meminta password m-Banking.
  - **Laporan (`/laporan`):** Skor kesehatan keuangan, grafik arus kas, analisis pos boros (Pareto 80/20), dan tombol unduh CSV.

---

## 7. Application Structure & Navigation

1. **Beranda (`/beranda`)** — Ringkasan total saldo, aksi cepat, pemasukan/pengeluaran, pos terbesar, transaksi terbaru, dan kartu Chat & Telegram.
2. **Transaksi (`/transaksi`)** — Filter, ringkasan mutasi, daftar catatan, dan form tambah cepat.
3. **Dompi Chat (`/chat`)** — Asisten AI pencatat bahasa sehari-hari, saldo dompet terkini, dan contoh perintah cepat.
4. **Dompet (`/dompet`)** — Pengelolaan dompet/rekening, transfer saldo antar-dompet, dan riwayat penyesuaian.
5. **Laporan (`/laporan`)** — Skor kesehatan finansial, perbandingan masuk vs keluar, kategori terbesar, dan ekspor CSV.
6. **Pengaturan (`/pengaturan`)** — Integrasi Bot Telegram `@dompi25_bot`, mode Terang/Gelap, preferensi format, dan profil akun.

---

## 8. Design Tokens (Starter CSS)

```css
:root {
  /* Brand */
  --color-brand-navy: #172033;
  --color-brand-mint: #35C9A5;
  --color-brand-mint-dark: #168B70;
  --color-brand-blue: #5B8DEF;
  --color-brand-lavender: #9B8AFB;

  /* Neutral (Light) */
  --color-bg-canvas: #F5F7FA;
  --color-bg-surface: #FFFFFF;
  --color-bg-subtle: #F5F7FA;
  --color-text-primary: #172033;
  --color-text-secondary: #303B4F;
  --color-text-muted: #697386;
  --color-text-placeholder: #AAB2C0;
  --color-border-default: #E8EBF1;
  --color-border-strong: #D9DEE7;

  /* Semantic */
  --color-success: #16845B;
  --color-success-bg: #E5F5ED;
  --color-danger: #D94B4B;
  --color-danger-bg: #FCECEC;
  --color-warning: #A96B12;
  --color-warning-bg: #FFF3D9;
  --color-info: #356BCB;
  --color-info-bg: #EAF1FF;

  /* Typography */
  --font-heading: "Manrope", system-ui, sans-serif;
  --font-body: "DM Sans", system-ui, sans-serif;

  /* Spacing */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;

  /* Radius */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-xl: 20px;
  --radius-2xl: 24px;
  --radius-full: 999px;

  /* Elevation */
  --shadow-sm: 0 1px 2px rgba(23, 32, 51, 0.06);
  --shadow-md: 0 4px 12px rgba(23, 32, 51, 0.08);
  --shadow-lg: 0 12px 32px rgba(23, 32, 51, 0.12);
}

.dark {
  --color-bg-canvas: #0B111E;
  --color-bg-surface: #121A2B;
  --color-bg-subtle: #172033;
  --color-text-primary: #F1F5F9;
  --color-text-secondary: #CBD5E1;
  --color-text-muted: #94A3B8;
  --color-text-placeholder: #64748B;
  --color-border-default: #23304A;
  --color-border-strong: #2E3E5E;

  --color-success: #35C9A5;
  --color-success-bg: #132D28;
  --color-danger: #F87171;
  --color-danger-bg: #321B22;
  --color-warning: #FBBF24;
  --color-warning-bg: #2F2614;
  --color-info: #60A5FA;
  --color-info-bg: #172540;
}
```
