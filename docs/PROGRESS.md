# Progres — web-ukai-mentor

## Sekarang
- Tahap: **refactor 9 menu → 4** (`docs/SCOPE.md`) dengan struktur per fitur (`CLAUDE.md` Arsitektur). Login selesai & disetujui user (`src/features/auth`), jadi contoh struktur untuk fitur berikutnya. Kerja di branch `refactor/3-menu`, bukan `main`.
- Layout baru (`src/app/layout`) membungkus semua halaman; komponen dasar di `src/shared/ui`, dilihat di `/ui` (hanya development); ikon Phosphor. Layout lama sudah dihapus.
- Hari Ini (`src/features/today`, `/dashboard`) selesai: kehadiran peserta + check-in/out mentor (online langsung, offline lewat modal lokasi + foto). Absensi Mentor & Dashboard lama sudah dihapus. Check-in/out baru diuji dengan API, kamera, dan GPS tiruan.
- Jadwal (`src/features/schedule`, `/schedules`) tahap 1–3: kalender, filter, detail, jadwalkan ulang, status terlaksana, PDF wali kelas, kehadiran peserta jadwal lampau + PDF. Halaman Jadwal dan Kehadiran Peserta lama sudah dihapus. Baru diuji dengan API tiruan. Materi bisa ditambah dan dihapus di detail Jadwal dan di Hari Ini (`SessionMaterials`, di Hari Ini diringkas satu baris).
- Tukar & Pindah (`/schedule-swaps`, `SwapPage` di `features/schedule`) selesai sebagai menu sendiri; bisa diajukan juga dari detail Jadwal. Halaman lama sudah dihapus. Baru diuji dengan API tiruan.
- Kelas (`src/features/classes`, `/classes`) selesai & disetujui user; isinya di `PAGES.md`. Halaman Peserta & Rekap Kelas lama sudah dihapus. Kelompok menampilkan rekap kehadiran (sudah dicoba dengan akun mentor asli).
- Halaman & menu Progress Materi dan Tunggakan Tryout lama sudah dihapus beserta komponen mati dan `recharts`; isinya kini tab di kelas perwalian (disetujui user). Tahap penutup & perapian selesai 2026-12-18: struktur lama habis, fitur tidak saling mengimpor (kode bersama di `shared/`, komponen domain di `shared/components`), helper PDF di `shared/lib/pdf.js` (hasil PDF terbukti identik), nama service berbahasa Inggris, lint 0 masalah. Belum dicoba di browser setelah perapian. Langkah persis berikutnya: coba semua menu (`npm start`), lalu uji dengan akun asli dan deploy.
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
