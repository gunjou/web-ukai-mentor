# Halaman & alur saat ini

Acuan refactor: catatan fitur yang ada, bukan rancangan baru. Menu dan alur boleh berubah; kolom **Wajib dijaga** adalah aturan yang tetap berlaku.
Sumber: kode FE commit `f276511` & backend `ead6eac` (dibaca 2026-12-16, belum diuji di browser). Endpoint: `docs/API.md`.

## Kerangka aplikasi
- Route dilindungi `ProtectedRoute`: wajib login dan role `mentor`. Alamat tak dikenal kembali ke dashboard/login.
- Sesi di `localStorage` (`attendance_access_token`, `attendance_user`). Respons 401 → otomatis keluar. Tombol Keluar hanya menghapus sesi lokal.
- Layout baru: `src/app/layout` (sidebar tetap ≥1280px, di bawahnya laci; notifikasi, tema, akun). Sidebar tidak lagi bisa diciutkan.
- **Notifikasi**: request tukar/pindah masuk berstatus PENDING, 5 teratas + jumlah total. Dimuat ulang tiap 60 detik, saat jendela fokus, dan saat dibuka. Klik → `/schedule-swaps?request=<id>` langsung memilih permintaan itu.
- **Profil** (modal): ubah nama & no HP; email, role, status hanya dibaca. **Ganti password** (modal), dulu "Pengaturan".

| Menu | Route | Halaman |
|---|---|---|
| – | `/login` | LoginPage (baru, `features/auth`) |
| Hari Ini | `/dashboard` | TodayPage (baru, `features/today`) |
| Schedules | `/schedules` | SchedulePage |
| Tukar & Pindah | `/schedule-swaps` | SwapPage |
| Kelas | `/classes/:classId?` | ClassesPage |
| Materi Progress | `/materi-progress` | MateriProgressPage |
| Tryout Arrears | `/tryout-arrears` | TryoutArrearsPage |

## Halaman

### Login
Sudah versi baru. Email + password → simpan sesi → dashboard. Akun selain mentor ditolak; yang sudah login langsung ke dashboard. Kalender minggu berjalan (WIB) hanya tanggal, tanpa data jadwal.

### Hari Ini
Sesi terpilih (jam, kelas, kehadiran mentor, ringkasan peserta), pilihan sesi hari ini, materi sesi (lihat bagian Jadwal), dan daftar peserta untuk dicatat. Tanpa jadwal → jadwal berikutnya. Check-in/out mentor: online langsung tercatat, offline lewat modal lokasi + foto (kamera belakang dulu, bisa diganti ke depan; pratinjau dan hasil kamera depan dicerminkan). Aturannya di bagian berikutnya.

**Wajib dijaga**
- Sesi yang dibuka otomatis: berlangsung → belum check-out → berikutnya → terakhir selesai. Setelah mentor mencatat, sesi tidak pindah sendiri.
- Kehadiran tersimpan saat status diketuk; hapus catatan memakai konfirmasi.
- Balasan gagal → periksa data sebenarnya dulu, baru tampilkan error (`saveParticipantAttendance`).

### Check-in / check-out mentor (bagian dari Hari Ini)
Online langsung tercatat; offline lewat modal lokasi GPS + foto kamera langsung. Satu aksi berlaku untuk **semua kelas dalam sesi**.

**Wajib dijaga**
- Check-in hanya antara jam mulai dan selesai. Ini dijaga di FE saja; handler backend tidak memeriksa jam.
- Check-out setelah 2 jam sejak check-in atau saat jadwal selesai, mana yang lebih dulu (backend ikut memeriksa, toleransi 1 menit). Tetap bisa setelah jadwal lewat.
- GPS: sampling maksimal 12 detik, berhenti lebih awal bila akurasi ≤ 20 m, ditolak bila > 300 m (> 500 m = pesan "lokasi perkiraan").
- Setelah check-in, lokasi & foto dikosongkan: check-out wajib mengambil yang baru. Backend menolak check-out di luar radius titik check-in dan memberi arah/jarak.
- Percobaan ulang grup melewati jadwal yang sudah berhasil; check-out melewati jadwal yang belum check-in dan menampilkan peringatan.

### Jadwal
Sudah versi baru. Kalender bulanan + daftar sesi tanggal terpilih; klik sesi → detail (topik, catatan, jadwal awal, kelas, materi). Filter kelas dan online/offline.
Wali kelas: ditambah jadwal kelas perwalian yang diajar mentor lain (per bulan), sakelar "Jadwal mengajar saya", dan PDF kelas perwalian (filter kelas & tipe ikut berlaku).

- **Jadwalkan Ulang** (modal): tanggal, jam mulai, jam selesai. Sesi online dipindah **sekaligus untuk semua kelasnya** (permintaan user 2026-12-17); kelas offline dipindah satu per satu, kelasnya dipilih di form. Dikirim per kelas karena endpoint satu grup khusus admin; gagal di tengah → disebutkan jumlah yang sudah pindah, Simpan lagi mengirim ulang semuanya.
- **Status sesi lewat** (permintaan user 2026-12-17): *Terlaksana* = mentor check-in di salah satu kelasnya, tidak bisa dijadwalkan ulang; *Tidak terlaksana* = tanpa check-in, masih bisa; *Sudah lewat* = status belum/tidak bisa diketahui (kelas private, gagal dimuat), dikunci. Waktu baru wajib belum lewat. Dijaga di FE saja; backend tidak memeriksa. Rekap di Kelas memakai arti lain: terlaksana = jadwal sudah dimulai.
- **Materi** (`SessionMaterials`, dipakai juga di Hari Ini): daftar, tambah, dan hapus langsung di tempatnya (di Hari Ini diringkas satu baris, sisanya lewat "+N lainnya"); berlaku untuk semua kelas dalam sesi. Link http(s), judul terisi otomatis (`tanggal_mentor_topik`) dan bisa diubah, tipe dokumen/video, opsi boleh diunduh. Hapus = hilang dari semua jadwal yang melampirkan. Balasan gagal → periksa data sebenarnya dulu supaya tidak ganda.
- **Kehadiran** (`SessionAttendance`): sesi yang sudah lewat dan diajar sendiri; ringkasan, daftar peserta yang sama dengan Hari Ini (bisa dicatat, diubah, dihapus), dan satu PDF dengan bagian per kelas. PDF menulis "Belum dicatat", bukan Alpha (keputusan user 2026-12-17), dan terkunci bila ada daftar yang gagal dimuat.

**Wajib dijaga**: wali kelas hanya boleh reschedule dan melampirkan materi pada jadwal yang ia ajar (ditentukan dari `/jadwal/v2/group`, bukan nama); mentor hanya menghapus materi miliknya.

### Tukar & Pindah
Sudah versi baru.
- `SwapChange` (halaman & form): tukar = "Jadwal awal Anda" dan "Jadwal pengganti", dilihat dari mentor yang login; pindah = jadwalnya dan "Mentor pengganti". Istilah lepas/dapat dan angka tanggal besar ditolak user: tidak lazim, terbaca seperti skor.
- Satu permintaan tampil besar dan dijawab langsung di halaman (`SwapFocus`), daftarnya di samping (HP: digeser di atas). Yang terbuka pertama = yang masih menunggu. Batas jawab = jadwal paling awal dimulai. Ukuran dan susunan halaman tidak berubah untuk filter apa pun, termasuk hasil kosong (permintaan user 2026-12-17).
- Masuk / Terkirim / Semua, filter status, 20 per halaman.
- **Ajukan** (dari halaman ini, atau dari detail sesi di Jadwal dengan jadwal terisi): pilih jenis (Tukar/Pindah) → jadwal sendiri yang belum mulai → cari & pilih kandidat → alasan opsional (maks 500) → kirim. Tukar memilih grup jadwal mentor lain; Pindah memilih mentor penerima. Kandidat tukar hanya 14 hari ke depan (bawaan backend).
- **Detail**: penerima bisa Terima (dengan konfirmasi)/Tolak (+ catatan), pengaju bisa Batalkan (tanpa catatan), hanya saat PENDING.

**Wajib dijaga**: unit yang ditukar adalah satu grup; Terima langsung memindahkan jadwal. Status: PENDING → DITERIMA / DITOLAK / DIBATALKAN / KADALUARSA (kedaluwarsa bila jadwal sudah mulai). Respons 409 → muat ulang daftar & detail.

### Kelas
Sudah versi baru. Gambaran umum dulu, rincian setelah dipilih (permintaan user 2026-12-17).
- Tab Kelas (bawaan) / Kelompok / Booster di samping pencarian (nama atau batch). Per halaman: 4 kelas perwalian, 6 untuk yang lain. Ringkasan hanya dimuat untuk kartu yang tampil.
- Kelas perwalian: cincin % kehadiran, sebaran peserta (batas 60% dan 80%), 3 peserta terendah. Kartu lain: jumlah peserta dan sesi mentor berikutnya. Semua booster aktif tampil, bukan hanya yang diajar.
- Kelompok diambil dari jadwal mentor sendiri dan anggotanya dari daftar hadir jadwal itu, karena API kelompok khusus admin; tanpa email dan batch.
- Rincian: nama & email. Kelas perwalian ditambah rekap dari backend (semua sesi kelas, filter bulan) dan PDF.

**Wajib dijaga**: % kehadiran kelas hanya untuk wali kelas (keputusan user 2026-12-17).

### Tunggakan Tryout
Pilih kelas/booster → ringkasan (peserta, rata-rata progress, tunggakan) + grafik donat → tabel total soal, dikerjakan, tunggakan, progress. Cari, atur jumlah per halaman.

### Materi Progress
Pilih kelas (tanpa booster) → ringkasan + grafik donat → tabel total materi, dibuka, belum dibuka, progress. Cari, atur jumlah per halaman.

## Masalah yang ditemukan (belum diperbaiki)
1. Bahasa menu dan judul di halaman lama campur Inggris/Indonesia.
2. Pola pilih-kelas + cari + tabel + paginasi ditulis ulang di 2 halaman lama tersisa; kandidat utama untuk disatukan.

Masalah dari sisi data (Materi Progress terpotong 20, dll.): `docs/API.md` bagian C.
