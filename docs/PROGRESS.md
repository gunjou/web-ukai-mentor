# Progres — web-ukai-mentor

## Sekarang
- **Refactor 9 menu → 4** (`docs/SCOPE.md`) selesai di kode 2026-12-18: Login, Hari Ini, Jadwal, Tukar & Pindah, Kelas; halaman dan struktur lama sudah habis. Kerja di branch `refactor/3-menu`, bukan `main`; commit lokal belum semuanya di-push (cek `git status -sb`).
- Semua menu lulus uji browser dengan API tiruan setelah perapian (2026-12-18, laptop & HP); katalog `/ui` sudah memuat semua komponen `shared/ui`. Belum teruji dengan akun asli: Login, Hari Ini, Jadwal, Tukar & Pindah. Kelas: rekap kelompok sudah dicoba dengan akun mentor asli, tab wali kelas belum.
- Langkah persis berikutnya: uji dengan akun asli, lalu deploy (rincian di Todo).
- Sebelum build: pastikan `REACT_APP_API_URL` di `.env` mengarah ke server yang benar.

## Todo
- [ ] Login: coba dengan akun asli (baru diuji dengan API tiruan)
- [ ] Uji otomatis di browser: blokir semua host selain localhost, karena `.env` mengarah ke server luar; setelah uji dengan `REACT_APP_API_URL` tiruan, hapus `node_modules/.cache` (alamat tiruan ikut tersimpan)
- [ ] Hari Ini: coba check-in/out dengan akun asli di HP (kamera & GPS butuh HTTPS)
- [ ] Kelas private: API status & kehadiran peserta membalas 404 (query backend belum mencakupnya)
- [ ] Jadwal: coba dengan akun asli, terutama jadwalkan ulang beberapa kelas & status terlaksana; periksa isi PDF wali kelas
- [ ] Jadwal: larangan jadwalkan ulang sesi terlaksana baru dijaga di FE; backend `PATCH /jadwal/:id` belum menolak
- [ ] Tukar & Pindah: coba dengan dua akun mentor asli dan jadwal uji (Terima langsung memindahkan jadwal)
- [ ] Ditunda user 2026-12-17: check-out susulan. Server mencatat jam tombol ditekan, jadi sesi online yang terlambat check-out otomatis dibayar penuh (`q_payroll.py` `_hitung_sesi`); offline wajib di lokasi check-in
- [ ] Kelas: coba dengan akun wali kelas asli (tiga tab, PDF)
- [ ] Segera deploy FE ini: di versi yang masih tayang, Progress Materi & Tunggakan Tryout membalas 403 untuk mentor non-wali
- [ ] Deploy versi booster (manual oleh user, setelah backend); tukar jadwal & PDF booster belum diuji
- [ ] Ditunda, hanya bila client minta: Rekap Kelas booster (backend belum ada)

Riwayat: `docs/log/` (tidak perlu dibaca untuk mulai kerja).
