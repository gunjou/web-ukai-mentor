# web-ukai-mentor — aplikasi mentor (React CRA)

Aplikasi mentor UKAI Syndrome: jadwal, absensi mentor & peserta, tukar/pindah jadwal, kelas (peserta, rekap kehadiran; progress materi & tunggakan tryout khusus wali kelas). Mendukung jadwal & peserta **booster**.

**Refactor 9 menu → 4** (Hari Ini, Jadwal, Tukar & Pindah, Kelas): selesai dan sudah di `main`; tersisa uji dengan akun asli dan deploy. Tampilan mengikuti web-ukai-syndrome. Batasnya di `docs/SCOPE.md`.

## Arsitektur (kode saat ini)
- React 19 + CRA, react-router-dom 7, fetch wrapper `src/shared/lib/api.js`, Tailwind, @phosphor-icons/react (ikon), jspdf.
- Backend: Flask `../api-ukai-syndrome` (jadwal v1, absensi, `/booster/mentor/me`).
- **Struktur baru (wajib untuk kode baru)**: `src/features/<auth|today|schedule|classes|guide|ui-kit>/{pages,components,hooks,services,utils,context}` `src/shared/{ui,components,lib,hooks,context,services}` untuk yang dipakai lintas fitur (`ui` = komponen dasar tanpa logika bisnis; `components` = komponen domain seperti daftar peserta & materi sesi). Fitur tidak saling mengimpor: yang dipakai dua fitur pindah ke `shared`, dan `src/app/layout` untuk bingkai aplikasi (menu di `navigation.js`). Buat folder hanya bila ada isinya. `shared` tidak mengimpor `features`. Komponen `PascalCase.jsx`, file lain `camelCase.js`, tes di sebelah filenya. Contoh: `features/auth`. Komponen baru di `shared/ui` ikut ditampilkan di `features/ui-kit` (`/ui`, hanya development).
- Halaman tampil di dalam `shared/ui/PageFrame`; judul & tombolnya lewat `<PageHero>`. Halaman tanpa bingkai (Login) dibungkus kelas `theme-ukai` (fokus, reduced-motion).
- Booster: `src/shared/lib/target.js` (`getBoosterName` = fallback nama setelah kelas/kelompok, `getClassFilterKey`); picker kelas+booster di `features/classes/services/participantService.js` (id booster berprefix `b`).

## Aturan kerja (wajib)
- **Konfirmasi dulu** sebelum apa pun yang mengubah kode/alur/data (edit, commit, uji yang menulis DB). Membaca file boleh.
- Fitur yang sudah jalan hanya referensi; boleh diubah, digabung, atau dihapus sesuai `docs/SCOPE.md` (keputusan user 2026-12-16). Yang tetap berlaku: aturan "Wajib dijaga" di `docs/PAGES.md` untuk fitur yang dipertahankan.
- Jangan salin kode antar aplikasi (web-ukai-syndrome ↔ web-ukai-mentor ↔ web-ukai-peserta); memanggil API boleh.
- Tidak menambah dependency tanpa persetujuan. Jangan tampilkan isi `.env`.
- Data uji (prefix `__T…`) wajib dihapus permanen setelah uji (sisa 0).
- Respons singkat, Bahasa Indonesia, **setiap respons diakhiri opsi langkah berikutnya** (1/2/3).
- Setelah tiap tugas: perbarui `docs/PROGRESS.md` (Sekarang + Todo) dan tambah 1 baris ke `docs/log/YYYY-MM.md`.

## Perintah
- Jalan: `npm start` (port 3000). Gambar Panduan: `npm run panduan`. Lint: sama seperti web-ukai-syndrome (`eslint-config-react-app`).

## Dokumen: baca hanya yang dibutuhkan
Handoff "Sekarang" dari PROGRESS sudah tampil otomatis di awal sesi.

| Saat | Baca |
|---|---|
| Sebelum mengubah kode | `docs/SCOPE.md` |
| Menyentuh tampilan | `docs/UI-STYLE.md` |
| Menyentuh service/API | `docs/API.md`, grep endpoint-nya |
| Mengerjakan suatu halaman | `docs/PAGES.md`, bagian halaman itu saja |
| Menyentuh booster | `../api-ukai-syndrome/docs/BOOSTER.md`, per bagian |
| Menelusuri riwayat/alasan | `docs/log/`, lewat `grep`/`tail` |

## Hemat token
- Cari dulu dengan `grep`, lalu baca barisnya saja. File > 300 baris tidak dibaca utuh. Output perintah dibatasi (`head`, `--stat`).
- Jangan baca ulang file yang sudah ada di konteks, dan jangan menjalankan subagent kecuali diminta.
- Satu fakta di satu dokumen; dokumen lain cukup menunjuk. Jangan menulis yang sudah terlihat dari kode atau `git log`.
- Batas: CLAUDE.md ≤ 60 baris, PROGRESS ≤ 30, dokumen lain ≤ 120, log 1 baris per langkah (tanpa batas jumlah baris). Todo yang selesai dihapus setelah dicatat di log.
- Satu sesi untuk satu menu/tugas; ganti tugas → perbarui PROGRESS lalu mulai sesi baru.
