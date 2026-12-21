# Cakupan refactor

Disetujui user 2026-12-16. Dokumen ini **penentu** apa yang dibuat; `PAGES.md` (alur tiap halaman) dan `API.md` (endpoint) hanya rujukan.

## Tujuan
Mentor bisa melihat jadwal dan mencatat kehadiran dengan cepat. Tampilan lebih baik, menu lebih sedikit, kode lebih sederhana.

## Menu baru (9 → 4)

| Menu | Kebutuhan mentor | Isi | Menggantikan |
|---|---|---|---|
| **Hari Ini** (halaman awal) | "Apa yang harus saya lakukan sekarang?" | Jadwal hari ini, check-in/out, kehadiran peserta jadwal itu, materi sesi itu (permintaan user 2026-12-17) | Dashboard, My Attendance, Attendance |
| **Jadwal** | "Kapan saya mengajar, dan apa yang perlu diubah?" | Kalender, filter, detail, reschedule, lampiran materi, kehadiran peserta jadwal lampau (+ PDF), bukti hadir mentor di sesi offline (permintaan user 2026-12-18); tampilan & PDF wali kelas | Schedules, Attendance |
| **Tukar & Pindah** | "Siapa yang bisa menggantikan saya?" | Daftar, ajukan, dan jawab permintaan; menu sendiri supaya layout Jadwal tidak terganggu (permintaan user 2026-12-17) | Tukar & Pindah |
| **Kelas** | "Siapa peserta saya dan bagaimana kehadirannya?" | Gambaran per tab Kelas/Kelompok/Booster (jumlah peserta, sesi berikutnya, % kehadiran untuk wali kelas), lalu daftar peserta; rekap kehadiran + PDF, progress materi, dan tunggakan tryout khusus wali kelas; rekap kehadiran kelompok (permintaan user 2026-12-17) + PDF (permintaan user 2026-12-18); rincian per peserta dan kehadiran per sesi (disetujui user 2026-12-18) | Participants, Rekap Kelas, Materi Progress, Tunggakan Tryout |

Tetap ada di luar menu: login, notifikasi request tukar, profil, ganti password, tema terang/gelap (default terang, pilihan disimpan di `localStorage`; rincian `UI-STYLE.md`).

**Panduan** (`/panduan`, dibuka dari panel akun, disetujui user 2026-12-21): cara memakai aplikasi per tugas, maksimal 6 langkah dan paling banyak 3 gambar per topik, dengan sakelar tampilan Mobile / Desktop (bawaan mengikuti layar, permintaan user 2026-12-21). Gambar dibuat `npm run panduan` dengan akun dan data fiktif serta wajah kartun, tanpa menyentuh server.

Khusus development: menu **UI** (`/ui`), katalog komponen; tidak ikut ke hasil build (permintaan user 2026-12-16).

## Dihapus
- Kartu statistik, grafik, absensi terbaru, dan Aksi Cepat di Dashboard.
- Halaman Materi Progress dan Tunggakan Tryout, termasuk grafik donatnya; isinya pindah ke tab di rincian kelas perwalian. Tunggakan booster tidak ditampilkan lagi.
- File dan fungsi service yang tidak terpakai (`API.md` bagian C: "Fungsi service mati" dan "File tidak diimpor siapa pun").

Yang dihapus hanya tampilan di aplikasi ini. Endpoint backend tidak disentuh.

## Tidak masuk
Payroll, hasil tryout, kelola modul/materi/video, forum & komentar, fitur kelas private tersendiri, pengajuan izin/cuti, laporan baru. Nama kelas private pada jadwal tetap ditampilkan.

## Endpoint
- Daftar & detail jadwal memakai `/jadwal/v2/group`, menggantikan `/jadwal` dan `/jadwal/group`.
- Tidak dipakai lagi: `/tryout/tunggakan/monitoring/booster`.
- Endpoint lain di `API.md` bagian A tetap dipakai. Perubahan backend hanya yang tercatat di `API.md` bagian D.

## Aturan penjaga
1. Fitur yang tidak tertulis di sini tidak dibuat. Bila perlu, dokumen ini diubah dulu atas persetujuan user.
2. Setiap halaman menjawab satu kebutuhan pada tabel di atas. Informasi yang tidak membantu kebutuhan itu tidak ditampilkan.
3. Pilih kelas, pencarian, tabel, paginasi, serta status memuat/kosong/gagal memakai satu komponen bersama.
4. Aturan "Wajib dijaga" di `PAGES.md` tetap berlaku untuk semua fitur yang dipertahankan.
5. Tidak menambah dependency tanpa persetujuan user.
6. Dikerjakan per menu. Halaman lama dihapus setelah penggantinya disetujui user, sehingga aplikasi selalu bisa dipakai.
7. Bug di `PAGES.md` diperbaiki saat menu terkait dikerjakan, tidak terpisah.

## Selesai bila
- Hanya 4 menu tersisa, dan semua isi pada tabel di atas berfungsi untuk mentor biasa, wali kelas, dan jadwal booster.
- Tidak ada halaman, komponen, atau fungsi service yang tidak terpakai.
