# Progres — web-ukai-mentor

## Sekarang
- Tahap: **refactor 9 menu → 3** (`docs/SCOPE.md`) dengan struktur per fitur (`CLAUDE.md` Arsitektur). Login selesai & disetujui user (`src/features/auth`), jadi contoh struktur untuk fitur berikutnya. Kerja di branch `refactor/3-menu`, bukan `main`.
- Layout baru (`src/app/layout`) membungkus semua halaman lama; komponen dasar di `src/shared/ui`, dilihat di `/ui` (hanya development); ikon Phosphor. Layout lama sudah dihapus.
- Langkah persis berikutnya: contoh tampilan Hari Ini memakai komponen itu (terang & gelap).
- Sebelum build: pastikan `REACT_APP_API_URL` di `.env` mengarah ke server yang benar.

## Todo
- [ ] Login: coba dengan akun asli (baru diuji dengan API tiruan)
- [ ] Uji otomatis di browser: blokir semua host selain localhost, karena `.env` mengarah ke server luar
- [ ] Hari Ini: contoh tampilan → alur & struktur kode → kode → uji → hapus halaman lama
- [ ] Jadwal: urutan sama
- [ ] Kelas: urutan sama
- [ ] Terakhir: pindahkan `App.js` ke `src/app/`, `utils/api.js` & `utils/auth.js` ke `src/shared/lib/`, hapus token & folder lama
- [ ] Deploy versi booster (manual oleh user, setelah backend); tukar jadwal & PDF booster belum diuji
- [ ] Ditunda, hanya bila client minta: Rekap Kelas booster (backend belum ada)

Riwayat: `docs/log/` (tidak perlu dibaca untuk mulai kerja).
