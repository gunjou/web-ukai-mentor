# Endpoint untuk mentor

Sumber: kode `../api-ukai-syndrome` commit `ead6eac` (dibaca 2026-12-16, belum diuji dengan request nyata).
Dari 296 operasi backend, 119 bisa dipanggil token mentor atau tanpa login; **37 dipakai aplikasi ini**.
Swagger: `<REACT_APP_API_URL>/docs`. Bila dokumen ini beda dengan kode backend, kode yang benar.

## Konvensi
- Header `Authorization: Bearer <token>`; token berlaku 365 hari.
- Umumnya `{ status, data, meta? }`, error `{ status: "error", message }`. Pengecualian: `/auth/*` dan sebagian `/profile` menaruh pesan di `status` atau `msg`.
- 401 = token tidak valid (FE otomatis keluar), 403 = role/akses ditolak.
- Tanggal `YYYY-MM-DD`, jam `HH:MM`, bulan `YYYY-MM`. Pakai kolom `*_efektif` (sudah memperhitungkan reschedule).

## A. Dipakai sekarang (wajib tetap jalan setelah refactor)

| Endpoint | Parameter | Dipakai di |
|---|---|---|
| **Auth & profil** | | |
| `POST /auth/login` | `email, password` | Login |
| `GET /profile` · `PUT /profile` | PUT: `nama?, no_hp?` | Modal profil |
| `PUT /profile/password` | `password_lama, password_baru, konfirmasi_password_baru` | Modal profil |
| `GET /profile/wali-kelas` | – | Jadwal, Kelas |
| **Jadwal** | | |
| `PATCH /jadwal/:id` | `tanggal_reschedule, waktu_mulai_reschedule, waktu_selesai_reschedule` | Modal reschedule |
| `GET /jadwal/wali-kelas` | `bulan?` atau `start_date+end_date`, `id_paketkelas?, search?` | Jadwal (mode wali kelas) |
| **Tukar & pindah jadwal** | | |
| `GET /jadwal/tukar/kandidat` | `id_jadwal, tanggal?, id_mentor?, search?` | Tukar Jadwal |
| `GET /jadwal/tukar/kandidat-mentor` | `id_jadwal, search?` | Tukar Jadwal (pindah) |
| `POST /jadwal/tukar` | `jenis` TUKAR/PINDAH, `id_jadwal_asal`, `id_jadwal_tujuan` (TUKAR) / `id_mentor_tujuan` (PINDAH), `alasan?` | Tukar Jadwal |
| `GET /jadwal/tukar` | `tipe` masuk/keluar/semua, `status?, page, per_page` (maks 100) | Tukar Jadwal, notifikasi (polling 60 detik) |
| `GET /jadwal/tukar/:id` | – | Detail request |
| `PATCH /jadwal/tukar/:id/terima` · `/tolak` · `/batal` | `catatan_respon?` | Detail request |
| **Lampiran materi jadwal** | | |
| `GET /jadwal-materi/summary` | `id_jadwal` berulang | Jadwal (badge jumlah) |
| `GET /jadwal-materi/group` | `id_jadwal` berulang | Detail jadwal, Hari Ini |
| `POST /jadwal-materi/group/materi` | `id_jadwal[], judul, tipe_materi` document/video, `url_file, is_downloadable?` | Detail jadwal, Hari Ini |
| `DELETE /jadwal-materi/materi/:id` | – | Detail jadwal, Hari Ini (hanya milik sendiri) |
| **Absensi mentor** | | |
| `GET /absensi/mentor/:id_jadwal/status` | – | Hari Ini, Jadwal (sesi yang sudah lewat) |
| `POST /absensi/mentor/check-in` | form-data: `id_jadwal, latitude?, longitude?, accuracy?`, file **`evidence_url`** | Hari Ini |
| `POST /absensi/mentor/check-out` | sama, tetapi file bernama **`evidence`** | Hari Ini |
| **Absensi peserta** | | |
| `GET /absensi/peserta/jadwal/:id_jadwal` | – (hanya jadwal sendiri) | Hari Ini, Jadwal, Kelas (anggota kelompok) |
| `POST /absensi/peserta` | `id_jadwal, id_peserta, status_kehadiran` HADIR/IZIN/SAKIT/ALPHA | Hari Ini, Jadwal |
| `PATCH` · `DELETE /absensi/peserta/:id` | PATCH: `status_kehadiran` | Hari Ini, Jadwal |
| `GET /absensi/rekap/kelas/:id` · `/export` | `bulan?`; export = PDF | Kelas (khusus wali kelas) |
| **Kelas, peserta, monitoring** | | |
| `GET /paket-kelas/mentor` | – | Pilihan kelas |
| `GET /absensi/kelas/peserta` | `id_paketkelas` | Kelas |
| `GET /booster/mentor/me` · `/:id` | – | Pilihan booster, Kelas |
| `GET /tryout/tunggakan/monitoring` | `id_paketkelas, id_user?` | Tunggakan Tryout |
| `GET /tryout/tunggakan/monitoring/booster` | `id_booster, id_user?` | Tunggakan Tryout |
| `GET /materi/progress/monitoring` | `id_paketkelas, id_user?, id_modul?, page, limit` (default 20, maks 100) | Materi Progress |

## B. Belum dipakai — keputusan (mengikuti `SCOPE.md`)

| Endpoint | Kegunaan | Keputusan |
|---|---|---|
| `GET /jadwal/v2/group` · `/:id` | Seperti `/jadwal/group`, ditambah kelas private, `is_selesai`, `upcoming=1`; topik & tipe di level grup | **Dipakai** (sudah di Hari Ini & Jadwal), menggantikan `/jadwal` & `/jadwal/group` (bentuk respons beda, bukan ganti URL saja) |
| `GET /payroll/saya` · `/riwayat` · `/slip` | Honor per bulan/tahun, slip PDF | Tidak dipakai |
| `/hasil-tryout/*`, `GET /tryout/list` | Hasil & nilai tryout | Tidak dipakai |
| `/materi/mentor*`, `/modul/*`, `/video/*`, `/upload/image` | Kelola modul, materi, video | Tidak dipakai |
| `/kelas-private/*`, `/forum/*`, `/komentar/*` | Mentorship, diskusi | Tidak dipakai |
| `POST /auth/logout` | Blokir token; butuh body `jti` | Tidak dipakai untuk sekarang: daftar blokir hanya di memori server dan hilang saat restart |

Dari bagian A, yang berhenti dipakai setelah refactor: `/jadwal`, `/jadwal/group` (sudah), `/materi/progress/monitoring`, `/tryout/tunggakan/monitoring` (+ `/booster`).

**Filter tanggal jadwal v2: ditunda (disetujui user 2026-12-16).** Untuk mentor, `start_date`/`end_date` diabaikan sehingga seluruh riwayat selalu dikirim. Fungsi query-nya sudah mendukung tanggal; endpoint belum meneruskannya (`jadwal.py`, cabang `role != "admin"`). Refactor dimulai tanpa mengubah backend; filter ditambahkan hanya bila terasa lambat.

Tidak diperlukan: `PATCH /jadwal/switch-mentor` (sudah ada alur tukar dengan persetujuan), `/auth/login/web` & `/mobile`, `/auth/register/*`, `/peserta/template`, `/profile/kelas-saya`, `/paket-kelas/wali-kelas`, `/paket-kelas/:id`, `/peserta-kelas/:id/peserta`, `/jadwal-materi` per jadwal.

## C. Temuan untuk refactor
1. **Materi Progress berisiko terpotong**: FE tidak mengirim `page`/`limit` dan membuang `meta`, sedangkan backend membatasi 20 peserta per halaman.
2. **Nama kelas private tidak ikut di `/jadwal` & `/jadwal/group`** (v1 memberi label `KELAS` dengan nama kosong); v2 memuatnya.
3. **`/jadwal` & `/jadwal/group` mengabaikan filter tanggal untuk mentor**: selalu mengirim seluruh riwayat.
4. **`/paket-kelas/mentor` membalas 404 bila mentor tanpa kelas**; di FE dianggap daftar kosong (`getMentorClasses`).
5. **Backend: `/materi/progress/monitoring` tidak memeriksa apakah mentor mengampu kelas itu** (tunggakan tryout memeriksa). Perbaikannya di repo backend.
6. **Fungsi service mati**: `getScheduleById`, `getScheduleByIdGroup`, `createSchedule` & `updateSchedule` (khusus admin, mentor pasti 403).
7. **File tidak diimpor siapa pun** (hapus di tahap penutup): `hooks/useToast`; `utils/location`; `data/attendance`; `components/ui/` TableSkeleton, Table, Skeleton, Loading, Spinner, ErrorState, FormField, Label.
8. **Peserta yang belum dicatat dikirim sebagai `ALPHA`** di `/absensi/peserta/jadwal/:id`, dan `meta.alpha` ikut menghitungnya. Bedakan dengan `sudah_absen`.
9. **Kelas private**: status absensi mentor & daftar kehadiran peserta membalas 404 (query hanya mencakup kelas, kelompok, booster).
10. **Backend sebelum `20c097d`**: `POST /absensi/peserta` menyimpan data tetapi membalas 400 "Gagal menambahkan absensi peserta".

## D. Dibutuhkan dari backend (belum ada)
1. **Rekap kehadiran kelompok**, mis. `GET /absensi/rekap/kelompok/:id_kelompok`: kehadiran per peserta dari **semua** sesi kelompok, termasuk yang diajar mentor lain.
   - Akses: mentor yang punya jadwal aktif di kelompok itu; selain itu 404.
   - Bentuk `data` & `meta` sama dengan `/absensi/rekap/kelas/:id` (hitungan `build_rekap_peserta` dan `ringkasan_rekap_kelas` bisa dipakai ulang), ditambah `email` per peserta dan `nama_batch`.
   - Ditunda user 2026-12-17: FE belum menampilkan % kehadiran kelompok dan tidak menghitungnya dari sesi mentor sendiri, karena angkanya bukan keseluruhan. Setelah endpoint ada, tampilkan di rincian kelompok (menu Kelas).
