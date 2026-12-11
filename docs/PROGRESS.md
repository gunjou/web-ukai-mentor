# Progres — web-ukai-mentor

## Sekarang
- **2026-12-11: kelompok booster dihapus** — `utils/target.js`, `attendancePdf.js`, `ScheduleSwapPage.jsx` tidak memakai `nama_booster_kelompok`/`id_booster_kelompok` lagi. Di-commit & push 2026-12-11.
- Status: **dukungan Booster selesai** & lolos uji browser 2026-12-10 (mentor uji, data uji 0).
- Di-commit 2026-12-10 (sudah di-push ke origin/main 2026-12-10). File yang sengaja tidak di-commit user tetap dibiarkan.
- ⚠️ `src/utils/api.js` diubah ke `http://127.0.0.1:5001` untuk dev lokal — **jangan ikut di-commit/deploy**.
- Langkah persis berikutnya: deploy manual oleh user setelah backend.

## Todo
- [x] Commit 2026-12-10
- [x] Push 2026-12-10
- [ ] Deploy (manual oleh user)
- [ ] Belum diuji (risiko minor): Tukar Jadwal booster, filter booster Schedules untuk mentor non-wali kelas, export PDF berisi jadwal booster
- [ ] Ditunda, hanya bila client minta: Materi Progress & Rekap Kelas booster (backend belum ada)

## Selesai
- 2026-12-10 2a: `utils/target.js`; nama booster di dashboard, jadwal (kalender/detail/materi/reschedule), absensi, tukar jadwal (+cari), PDF
- 2026-12-10 2b: filter & hitungan kelas booster di Schedules (`getClassFilterKey`); filter mode wali kelas tidak diubah
- 2026-12-10 2c: pilihan booster di Peserta & Tunggakan Tryout (`getMentorClassesWithBooster`)

## Keputusan
- Nama booster hanya fallback setelah nama kelas/kelompok → tampilan lama identik.
- Id booster di picker memakai prefix `b` agar komponen picker lama tetap dipakai.
