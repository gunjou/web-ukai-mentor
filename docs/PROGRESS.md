# Progres — web-ukai-mentor

## Sekarang
- **Refactor 9 menu → 4** (`docs/SCOPE.md`) selesai di kode 2026-12-18: Login, Hari Ini, Jadwal, Tukar & Pindah, Kelas. Sudah di-merge ke `main` 2026-12-19.
- Semua menu lulus uji browser dengan API tiruan (laptop & HP). Dengan akun asli baru rekap kelompok di Kelas dan foto "Bukti hadir" di Jadwal; sisanya di Todo.
- Backend yang dibutuhkan (data menu Kelas `18d9bff`, bukti hadir `37f351b`) sudah di-deploy (info user). Semua PDF dibuat FE; endpoint export backend tidak dipakai lagi.
- **Panduan** (`/panduan`, dari panel akun): Login & Akun (4 topik), Hari Ini (5), Jadwal (4), Tukar & Pindah (4), Kelas (5), Kendala Umum (6) dengan sakelar gambar Mobile / Desktop selesai dan di-merge ke `main` 2026-12-21, isinya dinilai cukup oleh user. Topik baru: isi `features/guide/data/guides.js`, adegan di `scripts/panduan/screenshot.mjs`, data di `mock.js`, lalu `npm run panduan` (satu halaman saja: `npm run panduan -- /login`).
- Langkah persis berikutnya: uji dengan akun asli (Jadwal, Hari Ini, dan Tukar & Pindah mengubah data, pakai jadwal uji), lalu deploy FE.
- Sebelum build: pastikan `REACT_APP_API_URL` di `.env` mengarah ke server yang benar.

## Todo
- [ ] Deploy FE: celah di atas isi sticky pada modal (`shared/ui/Modal.jsx`, 2026-12-29)
- [ ] Periksa apakah link foto bukti hadir di CDN bisa dibuka tanpa login (memuat wajah & lokasi GPS)
- [ ] Segera deploy FE ini: di versi yang masih tayang, Progress Materi & Tunggakan Tryout membalas 403 untuk mentor non-wali
- [ ] Backend `api/auth.py` belum di-commit (2026-12-18): hanya contoh email & password login di Swagger; pastikan bukan akun asli sebelum commit, atau batalkan
- [ ] Login: coba dengan akun asli (baru diuji dengan API tiruan)
- [ ] Akun: coba simpan profil dan ganti password dengan akun asli; backend belum punya syarat panjang password
- [ ] Jadwal: cek "Bukti hadir" di tema gelap
- [ ] Uji otomatis di browser: blokir semua host selain localhost, karena `.env` mengarah ke server luar; setelah uji dengan `REACT_APP_API_URL` tiruan, hapus `node_modules/.cache` (alamat tiruan ikut tersimpan)
- [ ] Hari Ini: coba check-in/out dengan akun asli di HP (kamera & GPS butuh HTTPS)
- [ ] Kelas private: API status & kehadiran peserta membalas 404 (query backend belum mencakupnya)
- [ ] Jadwal: coba dengan akun asli, terutama jadwalkan ulang beberapa kelas & status terlaksana; periksa isi PDF wali kelas
- [ ] Jadwal: larangan jadwalkan ulang sesi terlaksana baru dijaga di FE; backend `PATCH /jadwal/:id` belum menolak
- [ ] Tukar & Pindah: coba dengan dua akun mentor asli dan jadwal uji (Terima langsung memindahkan jadwal)
- [ ] Ditunda user 2026-12-17: check-out susulan. Server mencatat jam tombol ditekan, jadi sesi online yang terlambat check-out otomatis dibayar penuh (`q_payroll.py` `_hitung_sesi`); offline wajib di lokasi check-in
- [ ] Kelas: coba dengan akun wali kelas asli (empat tab, rincian peserta, PDF) dan tema gelap; sekalian tinjau apakah tab Sesi terpakai (dipertahankan dulu, user 2026-12-18)
- [ ] Deploy versi booster (manual oleh user, setelah backend); tukar jadwal & PDF booster belum diuji
- [ ] Ditunda, hanya bila client minta: Rekap Kelas booster (backend belum ada)

Riwayat: `docs/log/` (tidak perlu dibaca untuk mulai kerja).
