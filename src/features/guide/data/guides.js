import {
  CalendarBlankIcon,
  ChalkboardTeacherIcon,
  ClockIcon,
  SwapIcon,
  UserIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";

// icon sama dengan menunya di app/layout/navigation.js.
// Langkah berlaku untuk HP dan laptop; hanya gambarnya yang berbeda.
// image = nama di public/guide-images tanpa akhiran -hp/-laptop, dibuat oleh `npm run panduan`.
// Nama tombol di teks harus sama dengan di aplikasi.
export const GUIDES = [
  {
    menu: "Login & Akun",
    icon: UserIcon,
    topics: [
      {
        title: "Cara masuk ke aplikasi",
        steps: [
          {
            text: "Buka aplikasi mentor, lalu isi email dan password Anda.",
          },
          {
            text: "Klik ikon mata bila ingin memeriksa password yang diketik.",
          },
          {
            text: "Klik Masuk.",
            image: "login-1",
            alt: "Halaman login dengan tombol Masuk ditandai",
          },
        ],
        notes: [
          "Hanya akun mentor yang bisa masuk. Admin dan peserta memakai aplikasi masing-masing.",
          "Anda tetap masuk walau aplikasi ditutup, sampai memilih Keluar.",
        ],
      },
      {
        title: "Cara mengubah nama dan nomor HP",
        steps: [
          {
            text: "Klik lingkaran berisi inisial nama Anda di kanan atas.",
            image: "akun-1",
            alt: "Halaman Hari Ini dengan lingkaran inisial di kanan atas ditandai",
          },
          {
            text: "Klik Ubah profil.",
            image: "profil-1",
            alt: "Panel akun dengan tombol Ubah profil ditandai",
          },
          {
            text: "Ubah nama atau nomor HP, lalu klik Simpan.",
            image: "profil-2",
            alt: "Isian profil dengan tombol Simpan ditandai",
          },
        ],
        notes: [
          "Tombol Simpan baru aktif setelah ada yang diubah.",
          "Nomor HP bisa diganti, tetapi tidak bisa dikosongkan.",
          "Email tidak bisa diubah dari sini.",
        ],
      },
      {
        title: "Cara mengganti password",
        steps: [
          {
            text: "Klik lingkaran inisial di kanan atas, lalu klik Ganti password.",
            image: "password-1",
            alt: "Panel akun dengan tombol Ganti password ditandai",
          },
          {
            text: "Isi password lama, lalu isi password baru dua kali.",
          },
          {
            text: "Klik Ganti Password.",
            image: "password-2",
            alt: "Isian ganti password dengan tombol Ganti Password ditandai",
          },
        ],
        notes: [
          "Password baru dipakai saat Anda login berikutnya.",
        ],
      },
      {
        title: "Cara keluar dari akun",
        steps: [
          {
            text: "Klik lingkaran inisial di kanan atas, lalu klik Keluar.",
            image: "keluar-1",
            alt: "Panel akun dengan tombol Keluar ditandai",
          },
          {
            text: "Klik Keluar sekali lagi untuk memastikan.",
            image: "keluar-2",
            alt: "Konfirmasi keluar dengan tombol Keluar ditandai",
          },
        ],
        notes: [
          "Selalu keluar bila memakai HP atau komputer milik orang lain.",
        ],
      },
    ],
  },
  {
    menu: "Hari Ini",
    icon: ClockIcon,
    topics: [
      {
        title: "Cara memilih sesi",
        steps: [
          {
            text: "Buka menu Hari Ini. Bila ada lebih dari satu sesi, daftarnya tampil di bagian sesi hari ini.",
          },
          {
            text: "Klik sesi yang ingin dibuka. Sesi yang terpilih berlatar kuning.",
            image: "pilih-sesi-1",
            alt: "Daftar dua sesi hari ini, dengan sesi pukul 15.00 yang belum check-out ditandai",
          },
          {
            text: "Periksa jam dan kelasnya sebelum mencatat kehadiran atau menambah materi.",
          },
        ],
        notes: [
          "Sesi yang sedang berlangsung terbuka otomatis.",
          "Tulisan oranye, misalnya Belum check-out, menandai sesi yang perlu diperhatikan.",
          "Bila tidak ada jadwal hari ini, yang tampil adalah jadwal Anda berikutnya.",
        ],
      },
      {
        title: "Cara check-in mentor",
        steps: [
          {
            text: "Buka menu Hari Ini saat sesi berlangsung, lalu klik Check-in. Untuk sesi online, check-in langsung tercatat dan selesai.",
            image: "absen-mentor-1",
            alt: "Halaman Hari Ini dengan tombol Check-in ditandai",
          },
          {
            text: "Untuk sesi offline, izinkan akses lokasi, lalu tunggu sampai akurasi lokasi muncul.",
          },
          {
            text: "Klik Buka Kamera, izinkan akses kamera, lalu klik Ambil Foto.",
          },
          {
            text: "Periksa fotonya, lalu klik Check-in.",
            image: "absen-mentor-2",
            alt: "Jendela check-in berisi lokasi dan foto, dengan tombol Check-in ditandai",
          },
        ],
        notes: [
          "Check-in hanya bisa dilakukan selama sesi berlangsung.",
          "Bila satu sesi berisi beberapa kelas, cukup check-in sekali untuk semuanya.",
          "Jangan lupa check-out setelah selesai mengajar.",
        ],
      },
      {
        title: "Cara check-out mentor",
        steps: [
          {
            text: "Selesai mengajar, buka menu Hari Ini, lalu klik Check-out. Untuk sesi online, check-out langsung tercatat dan selesai.",
            image: "check-out-1",
            alt: "Halaman Hari Ini dengan tombol Check-out ditandai",
          },
          {
            text: "Untuk sesi offline, tunggu sampai akurasi lokasi muncul.",
          },
          {
            text: "Klik Buka Kamera, lalu klik Ambil Foto. Foto saat check-in tidak dipakai lagi.",
          },
          {
            text: "Periksa fotonya, lalu klik Check-out.",
            image: "check-out-2",
            alt: "Jendela check-out berisi lokasi dan foto, dengan tombol Check-out ditandai",
          },
        ],
        notes: [
          "Check-out dibuka 2 jam setelah check-in atau saat sesi selesai, mana yang lebih dulu.",
          "Check-out sesi offline harus dilakukan di sekitar lokasi check-in.",
          "Lakukan check-out di hari yang sama. Setelah tengah malam, sesinya tidak tampil lagi di Hari Ini.",
        ],
      },
      {
        title: "Cara mencatat kehadiran peserta",
        steps: [
          {
            text: "Buka menu Hari Ini, lalu lihat bagian Catat kehadiran peserta.",
          },
          {
            text: "Klik Hadir, Izin, Sakit, atau Alpha di baris nama peserta. Catatan langsung tersimpan.",
            image: "absen-peserta-1",
            alt: "Daftar peserta dengan pilihan Hadir di baris Peserta A ditandai",
          },
          {
            text: "Salah pilih? Klik status yang benar.",
          },
          {
            text: "Untuk menghapus catatan, klik ikon panah melingkar di baris peserta, lalu klik Hapus.",
            image: "absen-peserta-2",
            alt: "Peserta A sudah tercatat hadir, dengan tombol hapus catatan ditandai",
          },
          {
            text: "Klik Belum untuk memastikan tidak ada peserta yang terlewat.",
          },
        ],
        notes: [
          "Catat semua peserta. Bila Anda sudah check-in, peserta yang belum dicatat dihitung Alpha di rekap kelas.",
          "Untuk daftar yang panjang, ketik nama di Cari nama peserta. Bila sesi berisi beberapa kelas, daftarnya bisa disaring per kelas.",
          "Untuk sesi yang sudah lewat, catat kehadirannya dari menu Jadwal.",
          "Kehadiran peserta kelas private belum tersedia di aplikasi.",
        ],
      },
      {
        title: "Cara menambah materi sesi",
        steps: [
          {
            text: "Buka menu Hari Ini, lalu klik Tambah Materi.",
            image: "materi-1",
            alt: "Halaman Hari Ini dengan tombol Tambah Materi ditandai",
          },
          {
            text: "Tempel link materi, misalnya dari Google Drive. Link harus diawali http:// atau https://.",
          },
          {
            text: "Periksa judulnya. Judul terisi otomatis dan bisa diubah.",
          },
          {
            text: "Pilih Dokumen atau Video. Centang Boleh diunduh peserta bila diizinkan.",
          },
          {
            text: "Klik Simpan.",
            image: "materi-2",
            alt: "Form Tambah Materi yang sudah diisi, dengan tombol Simpan ditandai",
          },
        ],
        notes: [
          "Materi dibagikan ke semua kelas di sesi itu.",
          "Pastikan link bisa dibuka oleh peserta, bukan hanya oleh Anda.",
          "Untuk menghapus, klik ikon tempat sampah di samping materi. Anda hanya bisa menghapus materi milik sendiri.",
        ],
      },
    ],
  },
  {
    menu: "Jadwal",
    icon: CalendarBlankIcon,
    topics: [
      {
        title: "Cara melihat jadwal",
        steps: [
          {
            text: "Buka menu Jadwal, lalu klik tanggal di kalender. Tanggal yang ada jadwalnya berisi jumlah atau jam sesinya.",
            image: "jadwal-1",
            alt: "Kalender Januari dengan tanggal 14 ditandai",
          },
          {
            text: "Klik sesi di daftar tanggal itu untuk membuka detailnya.",
            image: "jadwal-2",
            alt: "Daftar sesi tanggal 14 Januari dengan satu sesi ditandai",
          },
          {
            text: "Gunakan tombol panah untuk pindah bulan, dan Hari Ini untuk kembali ke tanggal sekarang.",
          },
          {
            text: "Gunakan pilihan kelas atau Online dan Offline untuk menyaring jadwal.",
          },
        ],
        notes: [
          "Detail sesi berisi topik, kelas, dan materi. Materi juga bisa ditambah dari sini.",
          "Tanda centang di kalender berarti sesi terlaksana karena mentornya check-in. Tanda silang berarti tidak terlaksana karena tidak ada check-in.",
          "Sudah lewat berarti status check-in belum diketahui, misalnya untuk kelas private. Hubungi admin bila jadwalnya perlu diubah.",
          "Dijadwal ulang berarti waktunya pernah diubah. Jadwal awalnya tertulis di detail sesi.",
          "Foto check-in dan check-out sesi offline bisa dilihat di bagian Bukti hadir.",
        ],
      },
      {
        title: "Cara menjadwalkan ulang sesi",
        steps: [
          {
            text: "Buka menu Jadwal, klik tanggalnya, lalu klik sesi yang ingin dipindah.",
          },
          {
            text: "Klik Jadwalkan Ulang. Untuk sesi online dengan beberapa kelas, tombolnya bernama Jadwalkan Ulang Semua.",
            image: "jadwal-ulang-1",
            alt: "Detail sesi dengan tombol Jadwalkan Ulang ditandai",
          },
          {
            text: "Bila diminta, pilih kelas yang akan dipindah.",
          },
          {
            text: "Isi tanggal, jam mulai, dan jam selesai yang baru dalam WIB.",
          },
          {
            text: "Klik Simpan.",
            image: "jadwal-ulang-2",
            alt: "Form Jadwalkan Ulang yang sudah diisi, dengan tombol Simpan ditandai",
          },
        ],
        notes: [
          "Sesi online dipindah sekaligus untuk semua kelasnya. Sesi offline dipindah satu kelas setiap kali.",
          "Sesi yang tidak terlaksana masih bisa dijadwalkan ulang bila akan diganti.",
          "Sesi yang sudah terlaksana tidak bisa dijadwalkan ulang.",
          "Waktu baru harus waktu yang belum lewat.",
          "Bila ingin digantikan mentor lain, gunakan Tukar / Pindah.",
        ],
      },
      {
        title: "Cara mengubah kehadiran sesi yang sudah lewat",
        steps: [
          {
            text: "Buka menu Jadwal, klik tanggalnya, lalu klik sesi yang sudah lewat.",
          },
          {
            text: "Di bagian Kehadiran, klik Lihat Peserta.",
            image: "sesi-lewat-1",
            alt: "Detail sesi yang sudah lewat dengan tombol Lihat Peserta ditandai",
          },
          {
            text: "Klik Hadir, Izin, Sakit, atau Alpha di baris nama peserta. Perubahan langsung tersimpan.",
            image: "sesi-lewat-2",
            alt: "Daftar kehadiran peserta dengan pilihan Hadir di baris Peserta C ditandai",
          },
          {
            text: "Klik Unduh PDF bila membutuhkan daftar hadirnya.",
          },
        ],
        notes: [
          "Hanya sesi yang Anda ajar sendiri yang bisa diubah.",
          "Di PDF, peserta yang belum dicatat ditulis Belum dicatat, bukan Alpha.",
        ],
      },
      {
        title: "Cara mengunduh jadwal kelas perwalian (khusus wali kelas)",
        steps: [
          {
            text: "Buka menu Jadwal, lalu pilih bulannya dengan tombol panah.",
          },
          {
            text: "Bila perlu, pilih kelas perwalian serta Online atau Offline.",
          },
          {
            text: "Klik PDF Kelas Perwalian.",
            image: "pdf-perwalian-1",
            alt: "Halaman Jadwal wali kelas dengan tombol PDF Kelas Perwalian ditandai",
          },
        ],
        notes: [
          "Tombol ini hanya tampil untuk wali kelas.",
          "Wali kelas juga melihat jadwal mentor lain di kelas perwaliannya. Nyalakan Jadwal mengajar saya untuk melihat jadwal sendiri saja.",
          "Sesi yang diajar mentor lain hanya bisa dilihat, tidak bisa diubah.",
        ],
      },
    ],
  },
  {
    menu: "Tukar & Pindah",
    icon: SwapIcon,
    topics: [
      {
        title: "Cara mengajukan tukar jadwal",
        steps: [
          {
            text: "Buka menu Tukar & Pindah, lalu klik Ajukan.",
            image: "tukar-1",
            alt: "Halaman Tukar & Pindah dengan tombol Ajukan ditandai",
          },
          {
            text: "Biarkan pilihan Tukar, lalu pilih jadwal Anda yang ingin ditukar.",
          },
          {
            text: "Pilih jadwal pengganti. Anda bisa mencari nama mentor, kelas, atau topik.",
          },
          {
            text: "Isi alasan bila perlu, lalu klik Kirim Permintaan.",
            image: "tukar-2",
            alt: "Form Ajukan Tukar yang sudah diisi, dengan tombol Kirim Permintaan ditandai",
          },
        ],
        notes: [
          "Tukar berarti Anda dan mentor lain saling bertukar jadwal. Bila hanya ingin digantikan, gunakan Pindah.",
          "Jadwal baru berubah setelah mentor lain menerima.",
          "Jadwal pengganti yang tampil hanya sampai 14 hari ke depan.",
          "Semua kelas di jam yang sama ikut ditukar.",
          "Satu jadwal hanya bisa ada di satu permintaan yang masih menunggu.",
          "Bisa juga dimulai dari menu Jadwal: buka detail sesi, lalu klik Tukar / Pindah.",
        ],
      },
      {
        title: "Cara memindahkan jadwal ke mentor lain",
        steps: [
          {
            text: "Buka menu Tukar & Pindah, klik Ajukan, lalu pilih Pindah.",
            image: "pindah-1",
            alt: "Form pengajuan dengan pilihan Pindah ditandai",
          },
          {
            text: "Pilih jadwal Anda yang ingin dipindahkan.",
          },
          {
            text: "Pilih mentor pengganti.",
          },
          {
            text: "Isi alasan bila perlu, lalu klik Kirim Permintaan.",
            image: "pindah-2",
            alt: "Form Ajukan Pindah yang sudah diisi, dengan tombol Kirim Permintaan ditandai",
          },
        ],
        notes: [
          "Pindah berarti jadwal Anda diserahkan ke mentor lain tanpa jadwal pengganti.",
          "Anda tetap mengajar sesi itu selama permintaan belum diterima.",
          "Satu jadwal hanya bisa ada di satu permintaan yang masih menunggu.",
          "Mentor pengganti harus terdaftar di kelas itu dan jadwalnya tidak bentrok.",
        ],
      },
      {
        title: "Cara menjawab permintaan mentor lain",
        steps: [
          {
            text: "Buka menu Tukar & Pindah, atau klik ikon lonceng lalu pilih permintaannya.",
          },
          {
            text: "Periksa jadwal, alasan, dan batas waktu di tulisan Jawab sebelum.",
          },
          {
            text: "Isi catatan bila perlu, lalu klik Terima atau Tolak.",
            image: "jawab-1",
            alt: "Permintaan tukar dari mentor lain dengan tombol Terima ditandai",
          },
          {
            text: "Bila menerima, periksa lagi jadwalnya, lalu klik Terima sekali lagi.",
            image: "jawab-2",
            alt: "Konfirmasi tukar jadwal dengan tombol Terima ditandai",
          },
        ],
        notes: [
          "Setelah diterima, jadwal langsung berpindah dan tidak bisa dibatalkan dari permintaan itu.",
          "Tolak langsung terkirim tanpa konfirmasi.",
        ],
      },
      {
        title: "Cara melihat atau membatalkan permintaan Anda",
        steps: [
          {
            text: "Buka menu Tukar & Pindah, lalu pilih Terkirim.",
            image: "batal-1",
            alt: "Halaman Tukar & Pindah dengan pilihan Terkirim ditandai",
          },
          {
            text: "Klik permintaan yang ingin dilihat. Statusnya tampil di daftar.",
          },
          {
            text: "Untuk membatalkan, klik Batalkan Permintaan. Permintaan langsung dibatalkan tanpa konfirmasi.",
            image: "batal-2",
            alt: "Permintaan yang terkirim dengan tombol Batalkan Permintaan ditandai",
          },
        ],
        notes: [
          "Menunggu: belum dijawab, masih bisa dibatalkan.",
          "Diterima: jadwal sudah berpindah.",
          "Ditolak atau Dibatalkan: jadwal tidak berubah.",
          "Kedaluwarsa: tidak dijawab sampai salah satu jadwalnya dimulai, jadi jadwal tidak berubah.",
        ],
      },
    ],
  },
  {
    menu: "Kelas",
    icon: ChalkboardTeacherIcon,
    topics: [
      {
        title: "Cara melihat kelas dan daftar peserta",
        steps: [
          {
            text: "Buka menu Kelas, lalu pilih Kelas, Kelompok, atau Booster.",
            image: "kelas-1",
            alt: "Halaman Kelas dengan pilihan Kelompok ditandai",
          },
          {
            text: "Bila daftarnya panjang, ketik nama atau batch di kolom pencarian.",
          },
          {
            text: "Klik nama kelas untuk membuka daftar pesertanya.",
            image: "kelas-2",
            alt: "Daftar kelas dengan Kelas Contoh A ditandai",
          },
          {
            text: "Klik Semua Kelas untuk kembali.",
          },
        ],
        notes: [
          "Kartu kelas menampilkan jumlah peserta dan sesi Anda berikutnya.",
          "Kelompok hanya tampil bila punya jadwal dengan Anda.",
          "Untuk kelas biasa dan booster, yang tampil hanya nama dan email peserta.",
        ],
      },
      {
        title: "Cara melihat rekap kehadiran (wali kelas dan kelompok)",
        steps: [
          {
            text: "Buka menu Kelas, lalu klik kelas perwalian Anda. Untuk kelompok, pilih Kelompok dulu, lalu klik nama kelompoknya.",
            image: "rekap-1",
            alt: "Kartu kelas perwalian dengan nama Kelas Contoh A ditandai",
          },
          {
            text: "Lihat kehadiran tiap peserta di bagian Kehadiran. Pilih bulan bila perlu.",
          },
          {
            text: "Klik Unduh Rekap PDF untuk menyimpan rekapnya.",
            image: "rekap-2",
            alt: "Rekap kehadiran kelas dengan tombol Unduh Rekap PDF ditandai",
          },
        ],
        notes: [
          "Warna hijau berarti kehadiran 80% ke atas, oranye 60% sampai di bawah 80%, dan merah di bawah 60%.",
          "Belum dicatat tidak mengurangi persentase kehadiran.",
          "Rekap menghitung semua sesi, termasuk yang diajar mentor lain.",
          "PDF selalu berisi seluruh peserta. Hanya pilihan bulan yang ikut, bukan pencarian atau penyaring lain.",
        ],
      },
      {
        title: "Cara melihat rincian satu peserta (wali kelas dan kelompok)",
        steps: [
          {
            text: "Buka rekap kehadiran, lalu klik nama peserta.",
            image: "rincian-1",
            alt: "Rekap kehadiran dengan nama Peserta C ditandai",
          },
          {
            text: "Periksa sesi yang tidak dihadiri dan yang belum dicatat.",
          },
          {
            text: "Klik Lihat semua sesi untuk melihat seluruh riwayatnya.",
            image: "rincian-2",
            alt: "Rincian Peserta C dengan tombol Lihat semua sesi ditandai",
          },
          {
            text: "Klik WhatsApp untuk menghubungi peserta.",
          },
        ],
        notes: [
          "Wali kelas juga bisa membuka Materi dan Tryout peserta itu.",
          "Tombol WhatsApp hanya tampil bila nomor HP peserta lengkap.",
        ],
      },
      {
        title: "Cara menemukan sesi yang belum dicatat (wali kelas dan kelompok)",
        steps: [
          {
            text: "Buka kelas perwalian atau kelompok Anda, lalu klik Sesi.",
          },
          {
            text: "Nyalakan Hanya yang belum dicatat.",
            image: "sesi-belum-1",
            alt: "Daftar sesi dengan pilihan Hanya yang belum dicatat ditandai",
          },
          {
            text: "Lihat tanggal dan mentornya, lalu minta mentor itu melengkapi kehadirannya.",
          },
        ],
        notes: [
          "Daftar ini hanya untuk dilihat. Untuk sesi Anda sendiri, catat kehadirannya dari menu Jadwal.",
          "Mentor tidak check-in berarti sesi itu tidak punya catatan check-in mentor.",
        ],
      },
      {
        title: "Cara memantau progress materi dan tunggakan tryout (khusus wali kelas)",
        steps: [
          {
            text: "Buka menu Kelas, lalu klik Progress Materi di kartu kelas perwalian.",
            image: "progress-1",
            alt: "Kartu kelas perwalian dengan tombol Progress Materi ditandai",
          },
          {
            text: "Lihat persentase dan jumlah materi yang belum dibuka tiap peserta.",
          },
          {
            text: "Untuk tryout, pindah ke Tunggakan Tryout. Di HP namanya Tryout.",
            image: "progress-2",
            alt: "Progress materi peserta dengan pilihan tunggakan tryout ditandai",
          },
          {
            text: "Klik nomor HP untuk mengingatkan peserta lewat WhatsApp.",
          },
        ],
        notes: [
          "Terakhir buka adalah terakhir kali peserta membuka materi, bukan terakhir login.",
          "Klik nama peserta untuk melihat materi atau tryout mana yang belum selesai.",
          "Unduh Rekap PDF mengikuti bagian yang sedang dibuka.",
        ],
      },
    ],
  },
  {
    menu: "Kendala Umum",
    icon: WarningCircleIcon,
    topics: [
      {
        title: "Lokasi tidak didapat saat check-in atau check-out",
        steps: [
          {
            text: "Baca pesan merah di bagian Lokasi. Pesan itu menjelaskan penyebabnya.",
          },
          {
            text: "Bila izin lokasi ditolak, buka pengaturan browser, lalu izinkan lokasi untuk aplikasi ini.",
          },
          {
            text: "Nyalakan GPS perangkat. Bila diminta, aktifkan juga Lokasi Akurat untuk browser.",
          },
          {
            text: "Klik Ambil Ulang.",
            image: "lokasi-ditolak-1",
            alt: "Pesan izin lokasi ditolak dengan tombol Ambil Ulang ditandai",
          },
        ],
        notes: [
          "Bila akurasinya terlalu rendah, pindah ke dekat jendela atau tempat terbuka.",
          "Di laptop lokasinya sering kurang akurat. Coba lagi dari HP.",
        ],
      },
      {
        title: "Kamera tidak bisa dibuka",
        steps: [
          {
            text: "Bila akses kamera ditolak, buka pengaturan browser, lalu izinkan kamera untuk aplikasi ini.",
          },
          {
            text: "Tutup aplikasi lain yang sedang memakai kamera.",
          },
          {
            text: "Klik Buka Kamera lagi.",
            image: "kamera-ditolak-1",
            alt: "Pesan akses kamera ditolak dengan tombol Buka Kamera ditandai",
          },
        ],
        notes: [
          "Foto harus diambil langsung dari kamera, tidak bisa dari galeri.",
        ],
      },
      {
        title: "Tombol check-in atau check-out tidak tampil atau tidak bisa diklik",
        steps: [
          {
            text: "Lihat tulisan di bagian Kehadiran saya. Di sana tertera jam check-in atau check-out dibuka.",
          },
          {
            text: "Untuk sesi offline, pastikan lokasi sudah didapat dan foto sudah diambil. Tombolnya baru aktif setelah keduanya ada.",
          },
          {
            text: "Bila tertulis Gagal dimuat, klik Coba Lagi.",
          },
        ],
        notes: [
          "Tidak check-in berarti waktu check-in sesi itu sudah lewat.",
          "Check-in kelas private belum tersedia di aplikasi.",
        ],
      },
      {
        title: "Check-out ditolak karena lokasi",
        steps: [
          {
            text: "Baca pesannya. Di sana tertulis ke arah mana dan berapa meter Anda perlu bergeser.",
          },
          {
            text: "Kembali ke sekitar tempat Anda check-in.",
          },
          {
            text: "Klik Ambil Ulang di bagian Lokasi, lalu klik Check-out lagi.",
          },
        ],
        notes: [
          "Ini hanya berlaku untuk sesi offline.",
        ],
      },
      {
        title: "Gagal masuk ke aplikasi",
        steps: [
          {
            text: "Periksa email, lalu klik ikon mata untuk memeriksa password yang diketik.",
            image: "gagal-login-1",
            alt: "Pesan email atau password salah dengan ikon mata ditandai",
          },
          {
            text: "Pastikan akun yang dipakai adalah akun mentor.",
          },
          {
            text: "Bila muncul pesan terlalu banyak percobaan, tunggu beberapa saat sebelum mencoba lagi.",
          },
        ],
        notes: [
          "Bila tiba-tiba diminta login lagi, sesi login Anda sudah berakhir. Masuk seperti biasa.",
        ],
      },
      {
        title: "Data gagal dimuat atau tidak terhubung ke server",
        steps: [
          {
            text: "Periksa koneksi internet Anda.",
          },
          {
            text: "Klik Coba Lagi, atau muat ulang halamannya.",
          },
        ],
        notes: [
          "Bila gagal saat menyimpan, periksa dulu apakah datanya sudah tersimpan sebelum mengulang.",
        ],
      },
    ],
  },
];
