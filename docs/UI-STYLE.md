# Aturan style

Tujuan: satu standar tampilan lintas aplikasi UKAI. Komponen boleh berbeda, **style tetap sama**.
Sumber: `../web-ukai-syndrome` branch `main`, commit `c9da80e` (`docs/UI-STYLE.md`, `docs/UI-STANDARD.md`, `src/components/ui`), dibaca 2026-12-16.
Cara melihat acuan tanpa pindah branch: `git -C ../web-ukai-syndrome show main:<path>`; contoh hidup: route `/komponen-ui`. Contoh hidup aplikasi ini: `/ui` (khusus development), komponennya di `src/shared/ui`.
Berlaku untuk semua halaman (`SCOPE.md`).

## Aturan utama
1. **Nama token, warna, ukuran, dan radius sama** dengan acuan. Kode komponen ditulis sendiri di sini, tidak disalin.
2. Di halaman tidak ada hex atau kelas warna lepas (`bg-blue-500`, `text-gray-700`, `bg-white`); pakai token. Pengecualian (keputusan user 2026-12-18): `white` dan `white/xx` di atas `brand` (bingkai, hero, Login, avatar akun), serta `black/50` untuk latar belakang modal/laci. Halaman `/ui` (khusus development) tidak terikat aturan ini.
3. Polos dan rapi: tanpa gradien hias, glow, garis aksen berwarna, emoji, atau ikon berlebihan. Juga tanpa watermark di luar sidebar (kecuali modal Ganti password), sapaan kosong, dan ikon/kalimat yang hanya mengulang label.
4. **Merah = identitas atau bahaya, bukan aktif/terpilih.** Aktif/terpilih = teks gelap tebal + kuning lembut.
5. **Teks putih di atas kuning dilarang**; pakai `ink`.
6. **Proporsi 60-30-10** per layar (perkiraan): 60% netral (`surface`, `card`), 30% `brand` (bingkai, hero), maksimal 10% `accent` (aksi utama, penanda aktif/hari ini).
7. Style berubah di acuan → dokumen ini ikut diperbarui. Style baru tidak dibuat hanya untuk aplikasi ini.

## Token

| Token | Nilai | Pakai |
|---|---|---|
| `brand` / `brand-dark` | `#a11d1d` / `#531d1d` | sidebar, hero, avatar |
| `brand-100` / `brand-50` | `#f9dede` / `#fdf3f3` | jarang |
| `accent` / `accent-hover` | `#eab308` / `#facc15` | tombol utama, menu aktif |
| `accent-dark` / `accent-50` | `#a16207` / `#fefbe8` | tanda terpilih, ikon kepala modal / latar terpilih |
| `ink`, `fg` | `#1f1a1a` | teks di atas kuning, teks utama |
| `fg-muted` / `fg-subtle` | `#5f5755` / `#736b68` | teks sekunder / label |
| `surface` / `line` | `#f7f6f5` / `#e9e6e3` | latar area kerja & hover / garis |
| `success` (+`50`) | `#16a34a` / `#f0fdf4` | berhasil, HADIR |
| `info` (+`50`) | `#2673c0` / `#eef6ff` | info, ONLINE |
| `warning` (+`50`) | `#c9690c` / `#fff2eb` | peringatan |
| `danger` (+`50`) | `#d02a3a` / `#fff2f1` | error, hapus, ALPHA |

Teks di atas merah: putih atau `#f3dada`. Cincin fokus keyboard: 2px `#1c80f0`.
Teks badge & alert memakai versi lebih tua agar terbaca (sama dengan acuan): `success-text` `#15803d`, `info-text` `#005ba6`, `warning-text` `#9f5103`, `danger-text` `#b00326`.
Tambahan di aplikasi ini: `card` `#ffffff` (pengganti `bg-white`), supaya kartu ikut berubah di tema gelap.

## Tema gelap
Tidak ada di acuan; palet di bawah khusus aplikasi ini. Tema terang tetap sama dengan acuan.

**Perilaku (keputusan user 2026-12-16)**
- Pertama kali dibuka selalu **terang**, tidak mengikuti setelan perangkat.
- Pilihan user disimpan di `localStorage` kunci `ukai-mentor-theme` (`light`/`dark`) dan dipakai saat dibuka lagi. Nilai lain atau storage tidak tersedia → terang.
- Kunci lama `kasvero-theme` tidak dibaca: kode lama mengisinya otomatis dari setelan perangkat, jadi isinya belum tentu pilihan user.
- Tema dipasang sebelum halaman tampil, supaya tidak berkedip terang dulu. Keluar akun tidak menghapus pilihan tema.
- Tombol ganti tema di header, ikon saja dengan label untuk pembaca layar dan tooltip.

**Cara kerja**: kelas `dark` di `<html>` mengganti nilai token (variabel CSS). Halaman cukup memakai token; `dark:` di halaman hanya untuk pengecualian yang tidak bisa ditangani token.

| Token | Gelap |
|---|---|
| `surface` / `card` / `line` | `#171313` / `#211b1b` / `#3a3130` |
| `fg` / `fg-muted` / `fg-subtle` | `#f5f1ef` / `#c4bab6` / `#a1958f` |
| `brand` (bingkai) / `brand-dark` | `#6b1717` / `#3f1111` |
| `accent`, `accent-hover`, `ink` | tetap (tombol kuning, teks gelap) |
| `accent-dark` / `accent-50` | `#facc15` / `#2f2710` |
| `success-text` / `success-50` | `#4ade80` / `#14291b` |
| `info-text` / `info-50` | `#7db8f2` / `#15273a` |
| `warning-text` / `warning-50` | `#fb9a4b` / `#33200f` |
| `danger-text` / `danger-50` | `#f87f8a` / `#38181c` |
| teks merah (badge OFFLINE) / latarnya | `#f0a3a3` / `#3a1717` |
| cincin fokus | `#5aa5f7` |

- Semua pasangan teks di tabel ini berkontras minimal 4.5:1 (dihitung, belum dilihat di layar).
- Yang dibalik hanya warna; ukuran, jarak, dan bentuk sama di kedua tema. Di tema gelap pemisah antarkartu memakai garis, bukan bayangan.
- `ink` hanya untuk teks di atas kuning; teks biasa memakai `fg`, karena `ink` tidak ikut terang.
- PDF selalu terang. Setiap halaman diperiksa di kedua tema sebelum dianggap selesai.

## Huruf
**Plus Jakarta Sans** 400–800.

| Peran | Gaya |
|---|---|
| Judul halaman | 22px (HP) / 28px, bold |
| Judul modal | 20px, extrabold |
| Judul kartu | 16px, bold |
| Isi / kontrol | 14px |
| Label form, keterangan | 13px (label semibold) |
| Eyebrow (label kecil konteks) | 11px, bold, kapital, renggang `.14em`, `fg-subtle` |

Angka, jam, dan tanggal memakai `tabular-nums`.

## Bentuk
- Kartu & panel `rounded-2xl`, garis `line`, latar `card`. Tombol, filter, chip, badge `rounded-full`. Input 10px. Tombol ikon baris tabel `rounded-lg`.
- Tinggi kontrol 40px; tombol kecil dan tombol ikon 32px (batas minimal target sentuh).
- Bayangan netral dan tipis; hanya panel melayang dan modal yang lebih tebal.

## Kerangka halaman ("bingkai brand")
- Sidebar merah 252px + hero merah membentuk satu bingkai. Area kerja `surface` bersudut kiri-atas membulat (28px HP, 36px desktop), kartu pertama menimpa hero 48px.
- Sidebar: logo + "Syndrome Ukai", keterangan "Mentor". Menu aktif = pil kuning teks gelap. Watermark logo putih opacity .07.
- Hero: hanya judul (= nama menu) tanpa keterangan, maksimal 1 tombol utama (+1 sekunder). Kanan atas: notifikasi, tema, akun sebagai tombol bulat 40px seragam (di bawah 1280px pindah ke bar atas).
- Halaman daftar setinggi layar, hanya isi daftar yang scroll. Halaman bukan daftar: area kerja yang scroll. Di HP, pilihan konteks (mis. sesi) di atas isi dan digeser ke samping; pencarian & filter daftar panjang menempel saat digulir.

| Lebar | Navigasi | Daftar data |
|---|---|---|
| < 768 | bar atas + laci | kartu 1 kolom |
| 768–1023 | bar atas + laci | kartu 2 kolom |
| 1024–1279 | bar atas + laci | tabel rapat |
| ≥ 1280 | sidebar tetap | tabel penuh |

## Komponen
- **Tombol**: `primary` kuning (satu per area), `secondary` putih bergaris, `ghost` aksi ringan, `danger` hanya di konfirmasi. Tombol ikon wajib punya label.
- **Toolbar**: cari dulu, lalu filter, aksi di kanan. Filter aktif = `accent-50` + garis kuning. "Reset filter" muncul hanya saat ada filter.
- **Filter**: 2–4 pilihan tetap → kontrol segmen; banyak pilihan → filter pil. Tab hanya untuk berpindah isi yang berbeda, aktif = garis bawah kuning. Dropdown selalu buatan sendiri (`Dropdown`, lewat `FilterSelect` atau `<Field as="select">`), bukan `<select>`: panel `rounded-2xl`, pilihan 40px, terpilih tebal + centang, disorot `accent-50`.
- **Tabel**: satu komponen untuk semua daftar, otomatis jadi kartu di bawah 1024px. Kepala kolom 11.5px kapital; angka rata kanan; kosong = `-`; aksi paling kanan.
- **Badge**: latar `*-50` + teks & garis senada. Kehadiran: HADIR `success`, IZIN `warning`, SAKIT `info`, ALPHA `danger`, belum absen `neutral`.
- **Kartu jadwal**: blok tanggal kiri (hari, tanggal besar, bulan) dipisah garis putus-putus; kanan jam besar, badge tipe (ONLINE `info`, OFFLINE `brand`), mentor, chip kelas (maksimal 6, lalu "+N lainnya" untuk membuka dan "Ringkas" untuk menutup). Terpilih/tujuan = nada kuning lembut.
- **Modal**: kotak ikon 48px `accent-50` + eyebrow (konteks) + judul (aksi) + 1 kalimat keterangan; khusus Ubah profil: avatar inisial, nama sebagai judul, aksi di eyebrow; khusus Ganti password (disetujui user 2026-12-19): kepala jadi panel `brand` dengan watermark & akun, di samping mulai 640px, di atas pada HP. Isi scroll di dalam. Footer kanan: Batal, lalu aksi utama; hanya info → "Tutup". Esc/klik latar menutup, kecuali sedang menyimpan. Lebar: `sm` konfirmasi, `md` form pendek, `lg` form dengan daftar, `xl` detail.
- **Lapisan**: modal, konfirmasi, dan laci memakai `<dialog>` (selalu teratas, tanpa z-index); dropdown & pratinjau 80, toast memakai `popover` (di atas modal), letaknya di bawah tombol header supaya menu & akun tetap bisa ditekan. Error saat modal terbuka tampil di bawah isian yang salah, atau sebagai alert di dalam modal bila bukan soal isian, karena toast tertutup modal.
- **Memuat**: skeleton berbentuk isi; spinner hanya di tombol. **Kosong**: apa yang terjadi + saran. **Gagal**: alert + "Coba Lagi".
- **Konfirmasi & toast**: buatan sendiri dengan gaya di atas, bukan `window.confirm`/`alert`.
- Animasi singkat dan mati bila `prefers-reduced-motion`.

## Bahasa
Bahasa Indonesia, kalimat pendek. Tombol = kata kerja ("Simpan", "Ajukan Tukar"). Tidak campur Inggris di menu dan judul.

## Perbedaan yang disengaja
- Ikon memakai Phosphor (`@phosphor-icons/react`, impor nama berakhiran `Icon`), permintaan user 2026-12-16; acuan memakai `react-icons/fi`. Ketebalan: `bold` umum (bawaan di `index.js`), `fill` menu aktif & toast, `duotone` kepala modal.
- Sakelar & kotak centang aktif memakai kuning. Komponen acuan masih merah, padahal aturannya sendiri melarang merah untuk status aktif.
- Tombol check-in/out di HP boleh selebar layar agar mudah ditekan.
- Login memakai isian dan tombol Masuk yang menyatu dalam satu bingkai, dengan proporsi dibalik: 60% `brand`, 30% netral, 10% `accent` (permintaan user 2026-12-16); form lain tetap mengikuti standar di atas.
