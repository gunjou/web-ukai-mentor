# Halaman & alur saat ini

Acuan refactor: catatan fitur yang ada, bukan rancangan baru. Menu dan alur boleh berubah; kolom **Wajib dijaga** adalah aturan yang tetap berlaku.
Sumber: kode FE commit `f276511` & backend `ead6eac` (dibaca 2026-12-16, belum diuji di browser). Endpoint: `docs/API.md`.

## Kerangka aplikasi
- Route dilindungi `ProtectedRoute`: wajib login dan role `mentor`. Alamat tak dikenal kembali ke dashboard/login.
- Sesi di `localStorage` (`attendance_access_token`, `attendance_user`). Respons 401 → otomatis keluar. Tombol Keluar hanya menghapus sesi lokal.
- Layout baru: `src/app/layout` (sidebar tetap ≥1280px, di bawahnya laci; notifikasi, tema, akun). Sidebar tidak lagi bisa diciutkan.
- **Notifikasi**: request tukar/pindah masuk berstatus PENDING, 5 teratas + jumlah total. Dimuat ulang tiap 60 detik, saat jendela fokus, dan saat dibuka. Klik → `/schedule-swaps?request=<id>` langsung membuka detail.
- **Profil** (modal): ubah nama & no HP; email, role, status hanya dibaca. **Ganti password** (modal), dulu "Pengaturan".

| Menu | Route | Halaman |
|---|---|---|
| – | `/login` | LoginPage (baru, `features/auth`) |
| Hari Ini | `/dashboard` | TodayPage (baru, `features/today`) |
| My Attendance | `/my-attendance` | MentorAttendancePage |
| Schedules | `/schedules` | SchedulePage |
| Tukar & Pindah Jadwal | `/schedule-swaps` | ScheduleSwapPage |
| Attendance | `/attendance` | AttendancePage |
| Rekap Kelas (hanya wali kelas) | `/class-recap` | ClassRecapPage |
| Participants | `/participants` | PesertaPage |
| Materi Progress | `/materi-progress` | MateriProgressPage |
| Tryout Arrears | `/tryout-arrears` | TryoutArrearsPage |

## Halaman

### Login
Sudah versi baru. Email + password → simpan sesi → dashboard. Akun selain mentor ditolak; yang sudah login langsung ke dashboard. Kalender minggu berjalan (WIB) hanya tanggal, tanpa data jadwal.

### Hari Ini
Sesi terpilih (jam, kelas, kehadiran mentor, ringkasan peserta), pilihan sesi hari ini, dan daftar peserta untuk dicatat. Tanpa jadwal → jadwal berikutnya. Check-in/out mentor: online langsung tercatat, offline lewat modal lokasi + foto (kamera belakang dulu, bisa diganti ke depan; pratinjau dan hasil kamera depan dicerminkan). Aturan check-in/out di bagian Absensi Saya berlaku di sini.

**Wajib dijaga**
- Sesi yang dibuka otomatis: berlangsung → belum check-out → berikutnya → terakhir selesai. Setelah mentor mencatat, sesi tidak pindah sendiri.
- Kehadiran tersimpan saat status diketuk; hapus catatan memakai konfirmasi.
- Balasan gagal → periksa data sebenarnya dulu, baru tampilkan error (`useToday`).

### Dashboard (lama, sudah diganti Hari Ini; file belum dihapus)
- Sapaan + tanggal; 4 kartu jadwal **hari ini** (total peserta, hadir, izin/sakit, alpha; `-` bila tidak ada jadwal).
- Grafik batang kehadiran **semua** jadwal; 2 jadwal terdekat (hari ini dulu, lalu mendatang).
- 5 absensi terbaru dari satu jadwal terpilih (jadwal pertama hari ini; bila tidak ada, jadwal paling lama).
- Aksi cepat: Jadwal, Absensi Saya, Absensi.

### Absensi Saya (check-in / check-out mentor; sudah ada di Hari Ini, halaman belum dihapus)
1. Daftar jadwal hari ini (WIB), digabung per jam + tipe pertemuan. Jadwal pertama terpilih otomatis.
2. Offline: ambil lokasi GPS + foto dari kamera langsung. Online: tanpa keduanya.
3. Check-in, lalu check-out. Satu aksi berlaku untuk **semua jadwal dalam grup**.

**Wajib dijaga**
- Check-in hanya antara jam mulai dan selesai. Ini dijaga di FE saja; handler backend tidak memeriksa jam.
- Check-out setelah 2 jam sejak check-in atau saat jadwal selesai, mana yang lebih dulu (backend ikut memeriksa, toleransi 1 menit). Tetap bisa setelah jadwal lewat.
- GPS: sampling maksimal 12 detik, berhenti lebih awal bila akurasi ≤ 20 m, ditolak bila > 300 m (> 500 m = pesan "lokasi perkiraan").
- Setelah check-in, lokasi & foto dikosongkan: check-out wajib mengambil yang baru. Backend menolak check-out di luar radius titik check-in dan memberi arah/jarak.
- Percobaan ulang grup melewati jadwal yang sudah berhasil; check-out melewati jadwal yang belum check-in dan menampilkan peringatan.

### Jadwal
Kalender bulanan. Warna membedakan online/offline; ada tanda reschedule, jumlah kelas, jumlah lampiran. Klik grup → **modal detail** (kelas, mentor, tanggal/jam efektif, topik, catatan, jadwal awal vs reschedule, lampiran).

| | Mentor biasa | Wali kelas |
|---|---|---|
| Data | Semua grup jadwal sendiri, sekali muat | Per bulan: jadwal kelas perwalian + jadwal sendiri |
| Tampilan | Daftar grup per tanggal | Tanpa filter kelas: ringkasan "n jadwal, n kelas" per tanggal; klik → detail. Dengan filter: daftar grup |
| Filter | Kelas, online/offline | Kelas perwalian, online/offline, sakelar "Jadwal mengajar saya" |
| Export PDF | – | Ya, jadwal kelas perwalian bulan itu |

- **Reschedule** (modal): tanggal, jam mulai, jam selesai; berlaku untuk **satu jadwal**, bukan satu grup.
- **Lampiran materi** (modal): berlaku untuk semua kelas dalam grup. Judul otomatis (`tanggal_mentor_topik`) atau manual, tipe dokumen/video, link http(s), opsi boleh diunduh. Hapus = hilang dari semua jadwal yang melampirkan.

**Wajib dijaga**: wali kelas hanya boleh reschedule jadwal yang ia ajar dan melampirkan materi di grup yang seluruhnya ia ajar; mentor hanya menghapus materi miliknya.

### Tukar & Pindah Jadwal
- Tab Request masuk / Request saya / Semua, filter status, 20 per halaman.
- **Ajukan**: pilih jenis (Tukar/Pindah) → grup jadwal sendiri → cari & pilih kandidat → alasan opsional (maks 500) → kirim. Tukar memilih grup jadwal mentor lain; Pindah memilih mentor penerima.
- **Detail**: penerima bisa Terima/Tolak (+ catatan), pengaju bisa Batalkan, hanya saat PENDING.

**Wajib dijaga**: unit yang ditukar adalah satu grup; Terima langsung memindahkan jadwal. Status: PENDING → DITERIMA / DITOLAK / DIBATALKAN / KADALUARSA (kedaluwarsa bila jadwal sudah mulai). Respons 409 → muat ulang daftar & detail.

### Absensi Peserta
Pilih jadwal → ringkasan (total, hadir, izin, sakit, alpha) → tabel (status, tanggal, pukul, akurasi GPS). Tambah absen untuk yang belum, ubah status, hapus (dengan konfirmasi). Cari, atur jumlah per halaman, export PDF.

### Rekap Kelas (wali kelas)
Pilih kelas (sengaja tidak otomatis) → filter bulan (dari backend, reset saat ganti kelas) → ringkasan → tabel per peserta: terlaksana/jadwal, hadir, izin, sakit, alpha, online, offline, % terlaksana, % keseluruhan. Cari; PDF dibuat backend.

### Peserta
Pilih kelas/booster → tabel nama & email. Cari, atur jumlah per halaman.

### Tunggakan Tryout
Pilih kelas/booster → ringkasan (peserta, rata-rata progress, tunggakan) + grafik donat → tabel total soal, dikerjakan, tunggakan, progress. Cari, atur jumlah per halaman.

### Materi Progress
Pilih kelas (tanpa booster) → ringkasan + grafik donat → tabel total materi, dibuka, belum dibuka, progress. Cari, atur jumlah per halaman.

## Masalah yang ditemukan (belum diperbaiki)
1. **Filter Jadwal mentor biasa tidak berfungsi**: respons grup v1 menaruh kelas & tipe pertemuan di `classes[]`, sedangkan filter membaca level grup. Akibatnya pilihan kelas kosong dan filter Online selalu kosong (`SchedulePage.jsx`, `ScheduleCalendar.jsx`).
2. **Dua aksi cepat Dashboard salah alamat**: `/my-attendence` dan `/attendence` (seharusnya `attendance`), jadi kembali ke dashboard (`QuickActions.jsx:31,40`).
3. **"+n jadwal lainnya" di kalender tidak bisa diklik**: grup ke-5 dan seterusnya pada satu tanggal tidak bisa dibuka.
4. **Absensi Peserta otomatis memilih jadwal paling lama**, bukan hari ini; semua riwayat ada dalam satu dropdown tanpa pencarian.
5. **Pilihan grup saat mengajukan tukar memuat jadwal lampau**, yang kemudian ditolak backend.
6. **Catatan respon tampil saat membatalkan request, tetapi isinya tidak dikirim.**
7. **"Jadwal milik sendiri" untuk wali kelas sebagian dicocokkan lewat nama mentor**, bukan ID; nama kembar bisa salah dikenali.
8. Bahasa menu dan judul campur Inggris/Indonesia; log data respons masih tercetak di console (`SchedulePage`, `useMentorAttendance`).
9. Pola pilih-kelas + cari + tabel + paginasi ditulis ulang di 5 halaman; kandidat utama untuk disatukan.

Masalah dari sisi data (Materi Progress terpotong 20, beban Dashboard, dll.): `docs/API.md` bagian C.
