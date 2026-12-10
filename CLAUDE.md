# web-ukai-mentor — aplikasi mentor (React CRA)

Aplikasi mentor UKAI Syndrome: dashboard, jadwal, absensi mentor & peserta, tukar/pindah jadwal, peserta, tunggakan tryout, progress materi, rekap kelas. Mendukung jadwal & peserta **booster**.

## Arsitektur
- React 19 + CRA, react-router-dom 7, fetch wrapper `src/utils/api.js`, Tailwind, lucide-react, recharts, jspdf.
- Backend: Flask `../api-ukai-syndrome` (jadwal v1, absensi, `/booster/mentor/me`).
- Lapisan: `pages/` → `hooks/` → `services/` (panggil API) ; UI dasar di `components/ui/`.
- Booster: `src/utils/target.js` (`getBoosterName` = fallback nama setelah kelas/kelompok, `getClassFilterKey`); picker kelas+booster di `services/participantService.js` (id booster berprefix `b`).

## Aturan kerja (wajib)
- **Konfirmasi dulu** sebelum apa pun yang mengubah kode/alur/data (edit, commit, uji yang menulis DB). Membaca file boleh.
- Fitur yang sudah jalan tidak boleh berubah perilaku; perubahan baru dibuat sebagai fallback/cabang tambahan.
- Jangan salin kode antar aplikasi (web-ukai-syndrome ↔ web-ukai-mentor ↔ web-ukai-peserta); memanggil API boleh.
- Tidak menambah dependency tanpa persetujuan. Jangan tampilkan isi `.env`.
- Data uji (prefix `__T…`) wajib dihapus permanen setelah uji (sisa 0).
- Respons singkat, Bahasa Indonesia, **setiap respons diakhiri opsi langkah berikutnya** (1/2/3).
- Setelah tiap tugas: perbarui `docs/PROGRESS.md` (Sekarang + Todo).

## Perintah
- Jalan: `npm start` (port 3000). Lint: sama seperti web-ukai-syndrome (`eslint-config-react-app`).

## Urutan baca
1. File ini. 2. `docs/PROGRESS.md`. 3. Status bersama fitur booster: `../api-ukai-syndrome/docs/PROGRESS.md`.
