// Disuntikkan ke halaman sebelum aplikasi berjalan: akun, jam, API, GPS, dan kamera tiruan.
// Semua nama fiktif dan wajahnya kartun. Tidak ada permintaan yang sampai ke server.
(() => {
  const DATE = "2027-01-11";
  // innerWidth belum mengikuti meta viewport saat skrip ini berjalan
  const isPhone = window.screen.width < 768;
  // Keadaan khusus adegan, ditulis di alamatnya: ?keadaan=dua-sesi, check-out, wali-kelas,
  // permintaan (tukar & pindah), belum-masuk, lokasi-ditolak, atau kamera-ditolak
  const scenario = new URLSearchParams(window.location.search).get("keadaan");

  // Jam dibekukan supaya gambar selalu sama
  const clock = scenario === "check-out" ? "21:05" : "19:05";
  const NOW = new Date(`${DATE}T${clock}:00+07:00`).getTime();
  const RealDate = Date;
  window.Date = class extends RealDate {
    constructor(...args) {
      super(...(args.length ? args : [NOW]));
    }
    static now() {
      return NOW;
    }
  };

  const user = {
    id_user: 1,
    nama: "Mentor Contoh",
    email: "mentor@example.com",
    role: "mentor",
  };
  localStorage.clear();
  if (scenario !== "belum-masuk") {
    localStorage.setItem("attendance_access_token", "tiruan");
    localStorage.setItem("attendance_user", JSON.stringify(user));
  }

  function drawTeacher(context) {
    const circle = (x, y, radius, color) => {
      context.fillStyle = color;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    };
    const { width } = context.canvas;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = "#dbeafe";
    context.fillRect(0, 0, width, 720);
    context.translate((width - 720) / 2, 0);
    context.fillStyle = "#2f6b57";
    context.fillRect(60, 60, 600, 300);
    circle(360, 770, 230, "#2673c0");
    context.fillStyle = "#f2c19b";
    context.fillRect(315, 470, 90, 100);
    circle(360, 330, 158, "#3b2a24");
    circle(360, 365, 140, "#f7cda9");
    circle(305, 355, 13, "#3b2a24");
    circle(415, 355, 13, "#3b2a24");
    circle(270, 405, 20, "#f3a99a");
    circle(450, 405, 20, "#f3a99a");
    context.strokeStyle = "#3b2a24";
    context.lineWidth = 9;
    context.lineCap = "round";
    context.beginPath();
    context.arc(360, 395, 48, 0.2 * Math.PI, 0.8 * Math.PI);
    context.stroke();
  }

  const photo = document.createElement("canvas");
  photo.width = 960;
  photo.height = 720;
  drawTeacher(photo.getContext("2d"));
  const PHOTO = photo.toDataURL("image/jpeg");

  const session = {
    id_jadwal: 1,
    status: 1,
    tanggal: DATE,
    tanggal_efektif: DATE,
    waktu_mulai: "19:00:00",
    waktu_mulai_efektif: "19:00:00",
    waktu_selesai: "21:00:00",
    waktu_selesai_efektif: "21:00:00",
    type_pertemuan: "OFFLINE",
    topik: "Farmakologi Dasar",
    classes: [{ id_jadwal: 1, id_paketkelas: 1, nama_kelas: "Kelas Contoh A" }],
  };
  const earlier = {
    ...session,
    id_jadwal: 2,
    waktu_mulai: "15:00:00",
    waktu_mulai_efektif: "15:00:00",
    waktu_selesai: "17:00:00",
    waktu_selesai_efektif: "17:00:00",
    type_pertemuan: "ONLINE",
    topik: "Farmasi Klinis",
    classes: [{ id_jadwal: 2, id_paketkelas: 2, nama_kelas: "Kelas Contoh B" }],
  };
  const onDate = (id_jadwal, tanggal) => ({
    ...session,
    id_jadwal,
    tanggal,
    tanggal_efektif: tanggal,
    classes: [{ ...session.classes[0], id_jadwal }],
  });
  // Selain hari ini, hanya terlihat di Jadwal: 3 = terlaksana, 4 = akan datang
  const own = [session, onDate(3, "2027-01-08"), onDate(4, "2027-01-14")];
  const homeroom = [
    {
      ...onDate(5, "2027-01-13"),
      id_paketkelas: 1,
      nama_kelas: "Kelas Contoh A",
      id_mentor: 9,
      nama_mentor: "Mentor Lain",
      status_absensi_mentor: "BELUM_CHECK_IN",
    },
  ];
  const participants = ["Peserta A", "Peserta B", "Peserta C"].map(
    (nama, index) => ({
      id_jadwal: 1,
      id_peserta: index + 1,
      nama,
      sudah_absen: false,
      status_kehadiran: "ALPHA",
    })
  );

  const group = (nama_mentor, id_jadwal, tanggal, nama_kelas, topik) => ({
    nama_mentor,
    id_jadwal_list: [id_jadwal],
    tanggal,
    waktu_mulai: "19:00:00",
    waktu_selesai: "21:00:00",
    jadwal: [{ id_jadwal, nama_kelas, topik }],
  });
  const mine = group("Mentor Contoh", 4, "2027-01-14", "Kelas Contoh A", "Farmakologi Dasar");
  const theirs = group("Mentor Lain", 6, "2027-01-16", "Kelas Contoh B", "Farmasi Klinis");
  const me = { nama: "Mentor Contoh" };
  const other = { nama: "Mentor Lain" };
  const requests =
    scenario === "permintaan"
      ? [
          {
            id_request: 7,
            arah: "masuk",
            jenis: "TUKAR",
            status: "PENDING",
            alasan: "Ada keperluan keluarga",
            mentor_pengaju: other,
            mentor_tujuan: me,
            grup_asal: theirs,
            grup_tujuan: mine,
          },
          {
            id_request: 8,
            arah: "keluar",
            jenis: "PINDAH",
            status: "PENDING",
            mentor_pengaju: me,
            mentor_tujuan: other,
            grup_asal: mine,
            grup_tujuan: null,
          },
        ]
      : [];

  // Menu Kelas: tiga sesi terlaksana dan satu yang belum dicatat
  const statuses = [
    ["HADIR", "HADIR", "HADIR"],
    ["HADIR", "IZIN", "HADIR"],
    ["ALPHA", "IZIN", "HADIR"],
  ];
  const count = (list, status) => list.filter((item) => item === status).length;
  const students = participants.map(({ nama, id_peserta }, index) => ({
    id_peserta,
    id_user: id_peserta,
    nama,
    email: `peserta${index + 1}@example.com`,
    no_hp: `08000000000${index + 1}`,
  }));
  const recap = students.map((student, index) => {
    const hadir = count(statuses[index], "HADIR");
    const counts = {
      hadir,
      izin: count(statuses[index], "IZIN"),
      sakit: 0,
      alpha: count(statuses[index], "ALPHA"),
      belum_dicatat: 1,
      terlaksana: 3,
      total_pertemuan: 8,
      persentase_hadir: Math.round((hadir * 100) / 3),
      persentase_keseluruhan: Math.round((hadir * 100) / 8),
    };
    return {
      ...student,
      ...counts,
      id_kelompok: 1,
      nama_kelompok: "Kelompok Contoh",
      online: counts,
      offline: counts,
    };
  });
  const held = ["2027-01-04", "2027-01-05", "2027-01-06", "2027-01-08"].map(
    (tanggal, index) => {
      const day = statuses.map((list) => list[index - 1]);
      return {
        ...onDate(20 + index, tanggal),
        topik: ["Farmasetika", "Kimia Farmasi", "Farmakognosi", "Farmakologi Dasar"][index],
        nama_mentor: index === 0 ? "Mentor Lain" : "Mentor Contoh",
        sudah_dimulai: true,
        mentor_check_in: index > 0,
        total_peserta: 3,
        hadir: count(day, "HADIR"),
        izin: count(day, "IZIN"),
        sakit: 0,
        alpha: count(day, "ALPHA"),
        belum_dicatat: index === 0 ? 3 : 0,
      };
    }
  );
  const META = {
    "GET /absensi/rekap/kelas/1": {
      total_peserta: 3,
      persentase_hadir_kelas: 66.67,
      daftar_bulan: ["2027-01"],
    },
    "GET /absensi/rekap/kelas/1/sesi": { daftar_bulan: ["2027-01"] },
    "GET /materi/progress/monitoring": { total_page: 1 },
  };

  // Isi berupa fungsi menerima parameter alamatnya
  const ROUTES = {
    "GET /jadwal/v2/group": scenario === "dua-sesi" ? [earlier, ...own] : own,
    "GET /paket-kelas/mentor": [
      { id_paketkelas: 1, nama_kelas: "Kelas Contoh A", nama_batch: "Batch Contoh" },
      { id_paketkelas: 2, nama_kelas: "Kelas Contoh B", nama_batch: "Batch Contoh" },
    ],
    "GET /booster/mentor/me": [],
    "GET /absensi/kelas/peserta": students,
    "GET /absensi/rekap/kelas/1": recap,
    "GET /absensi/rekap/kelas/1/sesi": held,
    "GET /absensi/rekap/kelas/1/peserta/3": {
      peserta: recap[2],
      sesi: held.map((item, index) => ({
        ...item,
        status_kehadiran: statuses[2][index - 1] ?? "BELUM_DICATAT",
      })),
    },
    "GET /materi/progress/monitoring": students.map((student, index) => ({
      ...student,
      progress_percentage: [100, 60, 20][index],
      materi_dibuka: [10, 6, 2][index],
      materi_belum_dibuka: [0, 4, 8][index],
      total_materi: 10,
      last_opened_at: `2027-01-${["10", "08", "05"][index]}T10:00:00`,
    })),
    "GET /jadwal/wali-kelas": homeroom,
    "GET /profile": { ...user, no_hp: "080000000000", status: 1 },
    "GET /profile/wali-kelas": {
      is_wali_kelas: scenario === "wali-kelas",
      total_kelas: scenario === "wali-kelas" ? 1 : 0,
      kelas:
        scenario === "wali-kelas"
          ? [{ id_paketkelas: 1, nama_kelas: "Kelas Contoh A" }]
          : [],
    },
    "GET /jadwal/tukar": (query) =>
      requests.filter(({ arah }) => ["semua", arah].includes(query.get("tipe"))),
    "GET /jadwal/tukar/7": requests[0],
    "GET /jadwal/tukar/8": requests[1],
    "GET /jadwal/tukar/kandidat": { grup_asal: mine, kandidat: [theirs] },
    "GET /jadwal/tukar/kandidat-mentor": {
      grup_asal: mine,
      kandidat: [{ id_mentor: 9, nama_mentor: "Mentor Lain" }],
    },
    "GET /jadwal-materi/group": [],
    "GET /jadwal-materi/summary": {},
    "GET /absensi/mentor/1/status": {
      check_in_at: scenario === "check-out" ? `${DATE}T19:05:00` : null,
      check_out_at: null,
    },
    "GET /absensi/mentor/2/status": {
      check_in_at: `${DATE}T15:02:00`,
      check_out_at: null,
    },
    "GET /absensi/mentor/3/status": {
      check_in_at: "2027-01-08T19:03:00",
      check_out_at: "2027-01-08T21:01:00",
      evidence_checkin_url: PHOTO,
      evidence_checkout_url: PHOTO,
    },
    "GET /absensi/peserta/jadwal/2": [],
    "GET /absensi/peserta/jadwal/3": participants.map((item, index) => ({
      ...item,
      id_jadwal: 3,
      id_absensi_peserta: index + 1,
      sudah_absen: index < 2,
      status_kehadiran: ["HADIR", "IZIN", "ALPHA"][index],
    })),
    "GET /absensi/peserta/jadwal/1": participants,
    "POST /absensi/peserta": { id_absensi_peserta: 1 },
  };

  window.unmocked = [];
  window.fetch = async (url, { method = "GET" } = {}) => {
    // Untuk panduan gagal login
    if (url.endsWith("/auth/login")) return new Response("{}", { status: 401 });
    const key = Object.keys(ROUTES).find((route) => {
      const [verb, path] = route.split(" ");
      return verb === method && String(url).split("?")[0].endsWith(path);
    });
    if (!key) window.unmocked.push(`${method} ${url}`);
    const query = new URLSearchParams(String(url).split("?")[1]);
    const data = typeof ROUTES[key] === "function" ? ROUTES[key](query) : ROUTES[key];
    return new Response(JSON.stringify({ data: data ?? null, meta: META[key] }), {
      status: key ? 200 : 404,
      headers: { "Content-Type": "application/json" },
    });
  };

  navigator.geolocation.watchPosition = (onSuccess, onError) => {
    setTimeout(() => {
      if (scenario === "lokasi-ditolak") onError({ code: 1 });
      else onSuccess({ coords: { latitude: 0, longitude: 0, accuracy: 12 } });
    }, 100);
    return 1;
  };

  if (navigator.mediaDevices) {
    navigator.mediaDevices.getUserMedia = async () => {
      if (scenario === "kamera-ditolak") throw new DOMException("", "NotAllowedError");
      const canvas = document.createElement("canvas");
      canvas.width = isPhone ? 720 : 1280; // webcam laptop mendatar
      canvas.height = 720;
      const context = canvas.getContext("2d");
      const stream = canvas.captureStream(10);
      // Digambar berulang: aliran kanvas hanya mengirim gambar saat ada perubahan
      setInterval(() => drawTeacher(context), 100);
      return stream;
    };
    navigator.mediaDevices.enumerateDevices = async () =>
      Array(isPhone ? 2 : 1).fill({ kind: "videoinput" });
  }
})();
