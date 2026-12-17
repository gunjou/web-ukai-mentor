# Progres — web-ukai-mentor

## Sekarang
- Tahap: **refactor 9 menu → 3** (`docs/SCOPE.md`) dengan struktur per fitur (`CLAUDE.md` Arsitektur). Login selesai & disetujui user (`src/features/auth`), jadi contoh struktur untuk fitur berikutnya. Kerja di branch `refactor/3-menu`, bukan `main`.
- Layout baru (`src/app/layout`) membungkus semua halaman lama; komponen dasar di `src/shared/ui`, dilihat di `/ui` (hanya development); ikon Phosphor. Layout lama sudah dihapus.
- Hari Ini (`src/features/today`, `/dashboard`) selesai: kehadiran peserta + check-in/out mentor (online langsung, offline lewat modal lokasi + foto). Absensi Mentor & Dashboard lama sudah dihapus. Check-in/out baru diuji dengan API, kamera, dan GPS tiruan.
- Langkah persis berikutnya: menu **Jadwal** (`SCOPE.md`, `PAGES.md` bagian Jadwal); putuskan dulu check-out susulan di Todo.
- Sebelum build: pastikan `REACT_APP_API_URL` di `.env` mengarah ke server yang benar.

## Todo
- [ ] Login: coba dengan akun asli (baru diuji dengan API tiruan)
- [ ] Uji otomatis di browser: blokir semua host selain localhost, karena `.env` mengarah ke server luar; setelah uji dengan `REACT_APP_API_URL` tiruan, hapus `node_modules/.cache` (alamat tiruan ikut tersimpan)
- [ ] Hari Ini: coba check-in/out dengan akun asli di HP (kamera & GPS butuh HTTPS)
- [ ] Putuskan: check-out susulan untuk sesi hari sebelumnya (Hari Ini hanya menampilkan sesi hari ini; usulan: di detail Jadwal)
- [ ] User melaporkan kehadiran peserta tidak bisa dicatat/diubah (2026-12-16): pastikan server memakai backend ≥ `20c097d`, lalu coba lagi
- [ ] Kelas private: API status & kehadiran peserta membalas 404 (query backend belum mencakupnya)
- [ ] Jadwal: urutan sama; kehadiran jadwal lampau + PDF pindah ke sini, baru kemudian hapus Kehadiran Peserta
- [ ] Kelas: urutan sama
- [ ] Terakhir: pindahkan `App.js` ke `src/app/`, `utils/api.js` & `utils/auth.js` ke `src/shared/lib/`, hapus token & folder lama
- [ ] Deploy versi booster (manual oleh user, setelah backend); tukar jadwal & PDF booster belum diuji
- [ ] Ditunda, hanya bila client minta: Rekap Kelas booster (backend belum ada)

Riwayat: `docs/log/` (tidak perlu dibaca untuk mulai kerja).
