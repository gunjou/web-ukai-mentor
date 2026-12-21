# Syndrome Ukai — Aplikasi Mentor

Aplikasi web untuk mentor UKAI Syndrome: melihat jadwal mengajar, mencatat kehadiran, bertukar jadwal, dan memantau peserta. Hanya akun dengan role `mentor` yang bisa masuk.

## Menu

| Menu | Alamat | Kegunaan |
|---|---|---|
| **Hari Ini** | `/dashboard` | Sesi hari ini: check-in/out mentor, kehadiran peserta, dan materi sesi |
| **Jadwal** | `/schedules` | Kalender bulanan, detail sesi, jadwalkan ulang, materi, kehadiran sesi lampau, dan PDF |
| **Tukar & Pindah** | `/schedule-swaps` | Mengajukan dan menjawab permintaan tukar atau pindah jadwal |
| **Kelas** | `/classes` | Peserta per kelas, kelompok, dan booster, beserta rekap kehadirannya |

Di kanan atas: notifikasi permintaan jadwal, tema terang/gelap, dan akun (ubah profil, ganti password, keluar).

**Khusus wali kelas:** jadwal kelas perwalian yang diajar mentor lain, rekap kehadiran seluruh kelas, progress materi, dan tunggakan tryout.

## Alur utama

1. **Mengajar.** Buka Hari Ini → check-in saat sesi berlangsung → catat kehadiran peserta → check-out. Sesi online langsung tercatat; sesi offline memerlukan lokasi GPS dan foto.
2. **Berhalangan, waktu bisa digeser.** Buka sesi di Jadwal → Jadwalkan Ulang.
3. **Berhalangan, perlu mentor lain.** Ajukan Tukar atau Pindah → mentor tujuan menerima → jadwal langsung berpindah.
4. **Memantau peserta.** Buka Kelas → pilih kelompok (atau kelas perwalian) → lihat rekap → unduh PDF.

Aturan lengkap tiap halaman ada di [docs/PAGES.md](docs/PAGES.md).

## Menjalankan

Perlu Node.js dan npm (terakhir diuji dengan Node 22), serta API `api-ukai-syndrome` yang bisa diakses.

```bash
npm install
```

Buat file `.env` di folder utama, tanpa garis miring di akhir alamat:

```
REACT_APP_API_URL=https://alamat-api-anda
```

```bash
npm start                 # http://localhost:3000
npm test                  # tes, mode pantau
CI=true npm test          # semua tes, sekali jalan
npx eslint --ext js,jsx src
npm run build             # hasil di folder build/
npm run panduan           # buat ulang gambar halaman Panduan (perlu Google Chrome)
```

Saat development ada menu tambahan **UI** (`/ui`) berisi katalog komponen; tidak ikut ke hasil build.

> Aksi di aplikasi mengubah data di API yang dituju `.env`. Jangan menguji check-in, jadwalkan ulang, atau tukar jadwal pada data asli.

## Deploy

1. Pastikan `REACT_APP_API_URL` benar **sebelum** build, karena nilainya ikut tertanam di hasil build.
2. Jalankan `npm run build`, lalu sajikan isi `build/` sebagai file statis.
3. Arahkan semua alamat yang bukan file ke `index.html`, supaya halaman tidak 404 saat dimuat ulang.
4. Pakai HTTPS: kamera dan GPS untuk check-in offline tidak berfungsi tanpa itu.
5. Pastikan API mengizinkan domain aplikasi ini (CORS).

## Struktur

React 19 (Create React App), React Router 7, Tailwind CSS, ikon Phosphor, dan jsPDF.

```
src/
├── app/         route dan bingkai aplikasi (menu, notifikasi, akun)
├── features/    satu folder per fitur: auth, today, schedule, classes, guide, ui-kit
└── shared/      yang dipakai lintas fitur: ui, components, context, hooks, lib, services
```

Fitur tidak saling mengimpor, dan `shared` tidak mengimpor `features`. Tes diletakkan di sebelah file yang diuji.

## Dokumentasi

| Dokumen | Isi |
|---|---|
| [docs/PROGRESS.md](docs/PROGRESS.md) | Posisi pekerjaan dan daftar tugas |
| [docs/SCOPE.md](docs/SCOPE.md) | Batas fitur aplikasi |
| [docs/PAGES.md](docs/PAGES.md) | Alur dan aturan tiap halaman |
| [docs/API.md](docs/API.md) | Endpoint yang dipakai |
| [docs/UI-STYLE.md](docs/UI-STYLE.md) | Aturan tampilan |
| [docs/log/](docs/log/) | Riwayat perubahan |
| [CLAUDE.md](CLAUDE.md) | Aturan kerja untuk Claude Code |
