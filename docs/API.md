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
| `GET /absensi/rekap/kelas/:id` · `/export` | `bulan?`; export = PDF | Kelas (khusus wali kelas); export tidak dipakai lagi sejak 2026-12-18, PDF dibuat FE |
| **Kelas, peserta, monitoring** | | |
| `GET /paket-kelas/mentor` | – | Pilihan kelas |
| `GET /absensi/kelas/peserta` | `id_paketkelas` | Kelas |
| `GET /booster/mentor/me` · `/:id` | – | Pilihan booster, Kelas |
| `GET /tryout/tunggakan/monitoring` | `id_paketkelas, id_user?` | Kelas (wali kelas) |
| `GET /tryout/tunggakan/monitoring/booster` | `id_booster, id_user?` | Tidak dipakai |
| `GET /materi/progress/monitoring` | `id_paketkelas, id_user?, id_modul?, page, limit` (default 20, maks 100) | Kelas (wali kelas) |

## B. Belum dipakai — keputusan (mengikuti `SCOPE.md`)

| Endpoint | Kegunaan | Keputusan |
|---|---|---|
| `GET /jadwal/v2/group` · `/:id` | Seperti `/jadwal/group`, ditambah kelas private, `is_selesai`, `upcoming=1`; topik & tipe di level grup | **Dipakai** (sudah di Hari Ini & Jadwal), menggantikan `/jadwal` & `/jadwal/group` (bentuk respons beda, bukan ganti URL saja) |
| `GET /payroll/saya` · `/riwayat` · `/slip` | Honor per bulan/tahun, slip PDF | Tidak dipakai |
| `/hasil-tryout/*`, `GET /tryout/list` | Hasil & nilai tryout | Tidak dipakai |
| `/materi/mentor*`, `/modul/*`, `/video/*`, `/upload/image` | Kelola modul, materi, video | Tidak dipakai |
| `/kelas-private/*`, `/forum/*`, `/komentar/*` | Mentorship, diskusi | Tidak dipakai |
| `POST /auth/logout` | Blokir token; butuh body `jti` | Tidak dipakai untuk sekarang: daftar blokir hanya di memori server dan hilang saat restart |

Dari bagian A, yang berhenti dipakai setelah refactor: `/jadwal`, `/jadwal/group` (sudah), `/tryout/tunggakan/monitoring/booster`.

**Filter tanggal jadwal v2: ditunda (disetujui user 2026-12-16).** Untuk mentor, `start_date`/`end_date` diabaikan sehingga seluruh riwayat selalu dikirim. Fungsi query-nya sudah mendukung tanggal; endpoint belum meneruskannya (`jadwal.py`, cabang `role != "admin"`). Refactor dimulai tanpa mengubah backend; filter ditambahkan hanya bila terasa lambat.

Tidak diperlukan: `PATCH /jadwal/switch-mentor` (sudah ada alur tukar dengan persetujuan), `/auth/login/web` & `/mobile`, `/auth/register/*`, `/peserta/template`, `/profile/kelas-saya`, `/paket-kelas/wali-kelas`, `/paket-kelas/:id`, `/peserta-kelas/:id/peserta`, `/jadwal-materi` per jadwal.

## C. Temuan untuk refactor
1. Materi Progress dulu terpotong 20 peserta; sudah diperbaiki (bagian D no. 2).
2. **Nama kelas private tidak ikut di `/jadwal` & `/jadwal/group`** (v1 memberi label `KELAS` dengan nama kosong); v2 memuatnya.
3. **`/jadwal` & `/jadwal/group` mengabaikan filter tanggal untuk mentor**: selalu mengirim seluruh riwayat.
4. **`/paket-kelas/mentor` membalas 404 bila mentor tanpa kelas**; di FE dianggap daftar kosong (`getMentorClasses`).
5. `/materi/progress/monitoring` dulu tidak memeriksa akses mentor; sudah diperbaiki, lihat bagian D no. 2.
6. Fungsi service mati (`getScheduleById`, `getScheduleByIdGroup`, `createSchedule`, `updateSchedule`) sudah dihapus (2026-12-18).
7. File yang tidak diimpor siapa pun sudah dihapus (2026-12-17).
8. **Peserta yang belum dicatat dikirim sebagai `ALPHA`** di `/absensi/peserta/jadwal/:id`, dan `meta.alpha` ikut menghitungnya. Bedakan dengan `sudah_absen`.
9. **Kelas private**: status absensi mentor & daftar kehadiran peserta membalas 404 (query hanya mencakup kelas, kelompok, booster).
10. **Backend sebelum `20c097d`**: `POST /absensi/peserta` menyimpan data tetapi membalas 400 "Gagal menambahkan absensi peserta".

## D. Ditambahkan di backend 2026-12-17 (sudah di-deploy; dipakai menu Kelas)
1. **`GET /absensi/rekap/kelompok/:id_kelompok`** `?bulan=YYYY-MM`: kehadiran per peserta dari **semua** sesi kelompok, termasuk yang diajar mentor lain.
   - Akses: mentor yang punya jadwal aktif di kelompok itu; selain itu 404.
   - Bentuk `data` & `meta` sama dengan `/absensi/rekap/kelas/:id`, ditambah `email` per peserta; `meta` memuat `id_kelompok`, `nama_kelompok`, `nama_batch`. PDF dibuat FE.
2. **Progress materi & tunggakan tryout khusus wali kelas** (keputusan user 2026-12-17): `GET /materi/progress/monitoring` dan `GET /tryout/tunggakan/monitoring` menerima admin dan wali kelas kelas itu; mentor lain 403. `/tryout/tunggakan/monitoring/booster` tidak berubah.
   - Progress materi dibatasi 20 peserta per halaman, maksimal `limit=100`; FE memuat semua halaman (`getMaterialProgress`).

3. **`GET /absensi/mentor/:id_jadwal/status`** (2026-12-18, sudah di-deploy; dipakai "Bukti hadir" di Jadwal): tambahan `evidence_checkin_url`, `evidence_checkout_url` (null = tanpa foto atau belum check-out). Hanya jadwal milik mentor itu; private tetap 404.

## E. Data menu Kelas (backend 2026-12-18, sudah di-deploy; FE memakai no. 1–6)
Semua `?bulan=YYYY-MM` opsional. Akses kelas = wali kelas, kelompok = mentor yang punya jadwal di sana; selain itu 404.
1. **`/absensi/rekap/kelas/:id`** (+ `/export`) dan **`/absensi/rekap/kelompok/:id`**: tambahan per peserta `email`, `id_kelompok`, `nama_kelompok` (null = belum punya kelompok), dan `belum_dicatat` (juga di `online`/`offline`).
   - Tanpa catatan: mentor check-in → Alpha; mentor tidak check-in → `belum_dicatat`, di luar `terlaksana` dan `persentase_hadir`.
   - Sesi kelompok dihitung sejak peserta bergabung, ditambah sesi yang sudah punya catatan (juga dari kelompok lama).
   - Susulan dihitung sesuai statusnya tanpa verifikasi (keputusan user 2026-12-18).
2. **`GET .../kelas/:id/sesi`** · **`GET .../kelompok/:id/sesi`**: `data[]` per jadwal, urut tanggal: `id_jadwal, tanggal_efektif, waktu_mulai_efektif, waktu_selesai_efektif, type_pertemuan, topik, id_mentor, nama_mentor, nama_kelas, nama_kelompok, sudah_dimulai, mentor_check_in, total_peserta, hadir, izin, sakit, alpha, belum_dicatat`. Di kelas, jumlahnya hanya peserta kelas itu.
3. **`GET .../kelas/:id/peserta/:id_peserta`** · **`GET .../kelompok/:id/peserta/:id_peserta`**: `data.peserta` (bentuk sama dengan no. 1) dan `data.sesi[]` (kolom jadwal no. 2 + `status_kehadiran` HADIR/IZIN/SAKIT/ALPHA/BELUM/BELUM_DICATAT, `jenis_absensi` tepat_waktu/susulan/null).
4. **`/materi/progress/monitoring`**: tambahan `email, no_hp, last_opened_at`; peserta tetap dikirim (total 0) bila kelas belum punya materi terbuka.
5. **`GET /materi/progress/monitoring/:id_user?id_paketkelas=`** (wali kelas, admin): `summary` dan `modul[]` (`nama_modul`, hitungan, `materi[]`: `judul, tipe_materi, sudah_dibuka, first_opened_at, last_opened_at`).
6. **`/tryout/tunggakan/monitoring`**: tambahan `email, no_hp`; tryout yang aksesnya belum dimulai tidak dihitung. Dengan `id_user`, tiap tryout memuat `access_start_at, access_end_at, sudah_berakhir`.
7. **Belum ada, ditunda (keputusan user 2026-12-18)**: nama peserta per sesi untuk sesi mentor lain (no. 2 hanya jumlah), rekap per tryout/per modul sekelas, rekap kehadiran booster, verifikasi susulan. Rekap kehadiran menolak admin (403).
