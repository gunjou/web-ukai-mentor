# Halaman & alur

Alur dan aturan tiap halaman sesuai kode di `main`. Alur boleh berubah; bagian **Wajib dijaga** adalah aturan yang tetap berlaku. Endpoint: `docs/API.md`.

## Kerangka aplikasi
- Route dilindungi `ProtectedRoute`: wajib login dan role `mentor`. Alamat tak dikenal kembali ke dashboard/login.
- Sesi di `localStorage` (`attendance_access_token`, `attendance_user`). Respons 401 → otomatis keluar. Tombol Keluar hanya menghapus sesi lokal.
- Layout: `src/app/layout` (sidebar tetap ≥1280px, di bawahnya laci; notifikasi, tema, akun).
- **Notifikasi**: request tukar/pindah masuk berstatus PENDING, 5 teratas + jumlah total. Dimuat ulang tiap 60 detik, saat jendela fokus, dan saat dibuka. Klik → `/schedule-swaps?request=<id>` langsung memilih permintaan itu.
- **Profil** (modal): ubah nama & no HP; email, role, status hanya dibaca. Nomor HP yang sudah ada tidak bisa dikosongkan (backend mengabaikan nilai kosong). **Ganti password** (modal). **Keluar** lewat konfirmasi; sesi habis tetap keluar otomatis.

| Menu | Route | Halaman |
|---|---|---|
| – | `/login` | LoginPage (`features/auth`) |
| Hari Ini | `/dashboard` | TodayPage (`features/today`) |
| Jadwal | `/schedules` | SchedulePage (`features/schedule`) |
| Tukar & Pindah | `/schedule-swaps` | SwapPage (`features/schedule`) |
| Kelas | `/classes/:classId?` | ClassesPage (`features/classes`) |
| – (panel akun) | `/panduan` | GuidePage (`features/guide`) |

## Halaman

### Login
Email + password → simpan sesi → dashboard. Akun selain mentor ditolak; yang sudah login langsung ke dashboard. Kalender minggu berjalan (WIB) hanya tanggal, tanpa data jadwal.

### Panduan
Isi di `features/guide/data/guides.js`. Hanya bisa dibuka setelah login, dan lupa password belum dibahas (dinilai cukup, user 2026-12-21). Nama tombol di teks harus sama persis dengan di aplikasi: bila tombol atau alur berubah, perbarui teksnya dan jalankan `npm run panduan`.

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
Kalender bulanan + daftar sesi tanggal terpilih; klik sesi → detail (topik, catatan, jadwal awal, kelas, materi). Filter kelas dan online/offline.
Wali kelas: ditambah jadwal kelas perwalian yang diajar mentor lain (per bulan), sakelar "Jadwal mengajar saya", dan PDF kelas perwalian (filter kelas & tipe ikut berlaku).

- **Jadwalkan Ulang** (modal): tanggal, jam mulai, jam selesai. Sesi online dipindah **sekaligus untuk semua kelasnya** (permintaan user 2026-12-17); kelas offline dipindah satu per satu, kelasnya dipilih di form. Dikirim per kelas karena endpoint satu grup khusus admin; gagal di tengah → disebutkan jumlah yang sudah pindah, Simpan lagi mengirim ulang semuanya.
- **Status sesi lewat** (permintaan user 2026-12-17): *Terlaksana* = mentor check-in di salah satu kelasnya, tidak bisa dijadwalkan ulang; *Tidak terlaksana* = tanpa check-in, masih bisa; *Sudah lewat* = status belum/tidak bisa diketahui (kelas private, gagal dimuat), dikunci. Waktu baru wajib belum lewat. Dijaga di FE saja; backend tidak memeriksa. Rekap di Kelas memakai arti lain: terlaksana = jadwal sudah dimulai.
- **Materi** (`SessionMaterials`, dipakai juga di Hari Ini): daftar, tambah, dan hapus langsung di tempatnya (di Hari Ini diringkas satu baris, sisanya lewat "+N lainnya"); berlaku untuk semua kelas dalam sesi. Link http(s), judul terisi otomatis (`tanggal_mentor_topik`) dan bisa diubah, tipe dokumen/video, opsi boleh diunduh. Hapus = hilang dari semua jadwal yang melampirkan. Balasan gagal → periksa data sebenarnya dulu supaya tidak ganda.
- **Bukti hadir** (`SessionProof`): foto & jam check-in/out, hanya sesi offline milik sendiri yang terlaksana dan hanya untuk dilihat; klik foto membuka pratinjau besar di modal. Dimuat saat detail dibuka. Kelas dengan catatan sama (selisih jam ≤ 5 menit) digabung jadi satu pasang, selain itu per kelas (`utils/proof.js`).
- **Kehadiran** (`SessionAttendance`): sesi yang sudah lewat dan diajar sendiri; ringkasan, daftar peserta yang sama dengan Hari Ini (bisa dicatat, diubah, dihapus), dan satu PDF dengan bagian per kelas. PDF menulis "Belum dicatat", bukan Alpha (keputusan user 2026-12-17), dan terkunci bila ada daftar yang gagal dimuat.

**Wajib dijaga**: wali kelas hanya boleh reschedule dan melampirkan materi pada jadwal yang ia ajar (ditentukan dari `/jadwal/v2/group`, bukan nama); mentor hanya menghapus materi miliknya.

### Tukar & Pindah
- `SwapChange` (halaman & form): tukar = "Jadwal awal Anda" dan "Jadwal pengganti", dilihat dari mentor yang login; pindah = jadwalnya dan "Mentor pengganti". Istilah lepas/dapat dan angka tanggal besar ditolak user: tidak lazim, terbaca seperti skor.
- Satu permintaan tampil besar dan dijawab langsung di halaman (`SwapFocus`), daftarnya di samping (HP: digeser di atas). Yang terbuka pertama = yang masih menunggu. Batas jawab = jadwal paling awal dimulai. Ukuran dan susunan halaman tidak berubah untuk filter apa pun, termasuk hasil kosong (permintaan user 2026-12-17).
- Masuk / Terkirim / Semua, filter status, 20 per halaman.
- **Ajukan** (dari halaman ini, atau dari detail sesi di Jadwal dengan jadwal terisi): pilih jenis (Tukar/Pindah) → jadwal sendiri yang belum mulai → cari & pilih kandidat → alasan opsional (maks 500) → kirim. Tukar memilih grup jadwal mentor lain; Pindah memilih mentor penerima. Kandidat tukar hanya 14 hari ke depan (bawaan backend).
- **Detail**: penerima bisa Terima (dengan konfirmasi)/Tolak (+ catatan), pengaju bisa Batalkan (tanpa catatan), hanya saat PENDING.

**Wajib dijaga**: unit yang ditukar adalah satu grup; Terima langsung memindahkan jadwal. Status: PENDING → DITERIMA / DITOLAK / DIBATALKAN / KADALUARSA (kedaluwarsa bila jadwal sudah mulai). Respons 409 → muat ulang daftar & detail.

### Kelas
Gambaran umum dulu, rincian setelah dipilih (permintaan user 2026-12-17).
- Tab Kelas (bawaan) / Kelompok / Booster di samping pencarian (nama atau batch). Per halaman: 4 kelas perwalian, 6 untuk yang lain. Ringkasan hanya dimuat untuk kartu yang tampil.
- Kelas perwalian: cincin % kehadiran, sebaran peserta (batas 60% dan 80%), 3 peserta terendah, dan tautan langsung ke tiap tab (`?tab=`) supaya progress materi & tunggakan tryout terlihat dari luar (permintaan user 2026-12-18). Kartu lain: jumlah peserta dan sesi mentor berikutnya; kartu kelompok juga % kehadiran dari semua sesinya dan jumlah peserta di bawah 60% (disetujui user 2026-12-18). Semua booster aktif tampil, bukan hanya yang diajar.
- Kelompok diambil dari jadwal mentor sendiri dan rinciannya dari rekap kelompok (semua sesi, termasuk mentor lain; filter bulan), karena API kelompok khusus admin; tanpa batch.
- Rekap kehadiran (kelas perwalian & kelompok): pilihan Semua/Online/Offline (mengganti hitungan tabel dan ringkasan) dan filter kelompok hanya di kelas perwalian (permintaan user 2026-12-18). "Belum dicatat" tidak mengurangi % Kehadiran.
- Unduh Rekap PDF: satu tombol di kanan atas isi kelas perwalian (mengikuti tab aktif) dan kelompok (kehadiran), bukan di judul halaman. Semuanya dibuat FE (`recapPdf.js`), gaya slip payroll backend; memuat No. HP, dan email kecil di bawah nama. Urutan baris sama dengan web (`sortParticipants`), tetapi selalu seluruh kelas/kelompok: hanya bulan yang ikut, bukan pencarian, Online/Offline, atau kelompok (permintaan user 2026-12-18).
- Judul kolom Peserta, Kehadiran, Progress, dan Terakhir buka bisa diklik untuk mengurutkan, hanya di ≥ 1024px; yang belum punya sesi terlaksana selalu di akhir (permintaan user 2026-12-18).
- Tab Sesi (kelas perwalian & kelompok): kehadiran per sesi yang sudah dimulai, termasuk sesi mentor lain; filter bulan dan "Hanya yang belum dicatat". Hadir dihitung dari peserta yang sudah dicatat. Tidak bisa diklik (backend hanya mengirim jumlah) dan tanpa PDF (disetujui user 2026-12-18).
- Rincian peserta (`ParticipantDetail`, klik nama): yang perlu perhatian dulu (tidak hadir, belum dicatat, materi belum dibuka, tryout belum selesai), sisanya lewat "Lihat semua". Kelas perwalian tiga tab; kelompok hanya kehadiran; kelas biasa & booster tidak bisa diklik. Bulan mengikuti tabel, pilihan Online/Offline tidak. Tombol WhatsApp hanya untuk nomor 08xx yang utuh.
- Progress Materi & Tunggakan Tryout (disetujui user 2026-12-18): No. HP membuka WhatsApp bila utuh; "Terakhir buka" = terakhir membuka materi, bukan login, dan "Belum pernah" dianggap paling lama saat diurutkan. Kelas tanpa materi/tryout menampilkan pesan, PDF dinonaktifkan. Di rincian peserta, tryout yang belum selesai dipisah: masih bisa dikerjakan dan sudah berakhir.
- Rincian kelas: nama & email. Kelas perwalian punya tab Kehadiran (rekap semua sesi, filter bulan), Sesi, Progress Materi, dan Tunggakan Tryout.

**Wajib dijaga**: % kehadiran kelas, progress materi, dan tunggakan tryout hanya untuk wali kelas (keputusan user 2026-12-17).

## Masalah yang ditemukan
Masalah dari sisi data: `docs/API.md` bagian C.
