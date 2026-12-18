import {
  filterRecap,
  filterSessions,
  getDetailTabs,
  getGroupOptions,
  getRateTone,
  getSections,
  getStartedSessions,
  getStudyGroups,
  mergeClasses,
  searchParticipants,
  hasNoContent,
  sortParticipants,
  sortRows,
  summarizeAttendance,
  summarizeRecap,
  summarizeSessions,
} from "./classes";

test("kelas perwalian di depan, tidak dobel, booster tetap ada", () => {
  const classes = mergeClasses(
    [
      { id_paketkelas: 1, nama_kelas: "A", nama_batch: "Batch 1" },
      { id_paketkelas: 2, nama_kelas: "B", nama_batch: "Batch 1" },
      { id_paketkelas: "b1", id_booster: 1, nama_kelas: "C", jumlah_peserta: 0 },
    ],
    [
      { id_paketkelas: 2, nama_kelas: "B" },
      { id_paketkelas: 3, nama_kelas: "D" },
    ]
  );

  expect(classes).toMatchObject([
    { id: "2", batch: "Batch 1", isHomeroom: true },
    { id: "3", batch: "", isHomeroom: true },
    { id: "1", isHomeroom: false, type: "class", total: null },
    { id: "b1", isHomeroom: false, type: "booster", total: 0 },
  ]);
});

test("ringkasan rekap: urut dari terendah, yang belum mulai di akhir", () => {
  const row = (nama, terlaksana, persentase_hadir) => ({ nama, terlaksana, persentase_hadir });
  const meta = { total_peserta: 4, persentase_hadir_kelas: 55 };

  const summary = summarizeRecap({
    data: [row("D", 0, 0), row("A", 5, 59.99), row("B", 5, 60), row("C", 5, 0)],
    meta,
  });
  expect(summary).toMatchObject({ total: 4, rate: 55 });
  expect(summary.ranked.map((item) => [item.nama, item.tone])).toEqual([
    ["C", "danger"],
    ["A", "danger"],
    ["B", "warning"],
    ["D", null],
  ]);
  expect(summarizeRecap({ data: [row("D", 0, 0)], meta }).rate).toBeNull();
});

test("sesi per kelas: yang sedang berjalan bukan lewat dan bukan berikutnya", () => {
  const session = (id, date, classes) => ({
    id_jadwal: id,
    status: 1,
    tanggal_efektif: date,
    waktu_mulai_efektif: "19:00:00",
    waktu_selesai_efektif: "21:00:00",
    classes,
  });
  const a = { id_paketkelas: 1 };
  const booster = { id_booster: 1 };
  const result = summarizeSessions(
    [
      session(4, "2026-12-19", [a]),
      session(3, "2026-12-18", [a, booster]),
      session(2, "2026-12-17", [a]),
      session(1, "2026-12-16", [a, { id_kelompok: 9 }]),
    ],
    new Date("2026-12-17T20:00:00+07:00")
  );

  expect(result[1]).toMatchObject({ past: 1, total: 4, next: { id_jadwal: 3 } });
  expect(result.b1).toMatchObject({ past: 0, total: 1, next: { id_jadwal: 3 } });
  expect(result.k9).toMatchObject({ past: 1, total: 1, next: null });
});

test("kelompok diambil dari jadwal aktif, tidak dobel", () => {
  const session = (id_jadwal, id_kelompok, status = 1) => ({
    status,
    classes: [{ id_jadwal, id_kelompok, nama_kelompok: `Kelompok ${id_kelompok}` }],
  });

  expect(
    getStudyGroups([
      session(1, 10),
      session(2, 9),
      session(3, 10),
      session(4, 8, 0),
      { status: 1, classes: [{ id_jadwal: 5, id_paketkelas: 1 }] },
    ])
  ).toMatchObject([
    { id: "k9", name: "Kelompok 9", type: "group", groupId: 9 },
    { id: "k10", name: "Kelompok 10", type: "group", groupId: 10 },
  ]);
});

test("pencarian dan halaman per tab", () => {
  const classes = Array.from({ length: 8 }, (_, index) => ({
    id: String(index),
    name: `Reguler ${index}`,
    batch: index < 7 ? "Batch 1" : "Batch 2",
    isHomeroom: index === 0,
    type: index === 5 ? "booster" : "class",
  }));

  const [homeroom, taught] = getSections(classes, {
    type: "class",
    search: "",
    pages: { taught: 1 },
  });
  expect(homeroom).toMatchObject({ key: "homeroom", page: 1, total: 1 });
  expect(taught).toMatchObject({ page: 1, total: 6 });
  expect(getSections(classes, { type: "group", search: "", pages: {} })).toEqual([]);

  const many = classes.concat({ ...classes[7], id: "8" });
  expect(
    getSections(many, { type: "class", search: "", pages: { taught: 2 } })[1].items
  ).toMatchObject([{ id: "8" }]);

  const found = getSections(classes, { type: "class", search: " BATCH 2", pages: {} });
  expect(found).toHaveLength(1);
  expect(found[0].items[0].id).toBe("7");
});

test("email ditambahkan ke rekap dan ikut dicari", () => {
  const rows = [
    { id_peserta: 1, nama: "Ani", email: "satu@contoh.id" },
    { id_peserta: 2, nama: null },
  ];

  expect(searchParticipants(rows, " SATU@ ")).toEqual([rows[0]]);
  expect(searchParticipants(rows, "")).toHaveLength(2);
  expect(searchParticipants(rows, "undefined")).toHaveLength(0);
});

test("rekap disaring per kelompok dan tipe, ringkasannya dihitung ulang", () => {
  const count = (hadir, terlaksana, total_pertemuan) => ({
    hadir,
    terlaksana,
    total_pertemuan,
  });
  const rows = [
    { id_peserta: 1, id_kelompok: 10, nama_kelompok: "Kelompok 10", ...count(3, 4, 6), online: count(1, 2, 3), offline: count(2, 2, 3) },
    { id_peserta: 2, id_kelompok: null, nama_kelompok: null, ...count(0, 2, 3), online: count(0, 2, 3), offline: count(0, 0, 0) },
    { id_peserta: 3, id_kelompok: 2, nama_kelompok: "Kelompok 2", ...count(1, 1, 1), online: count(0, 0, 0), offline: count(1, 1, 1) },
  ];

  expect(getGroupOptions(rows).map((item) => item.label)).toEqual([
    "Kelompok 2",
    "Kelompok 10",
    "Belum punya kelompok",
  ]);
  expect(filterRecap(rows, { type: "", group: "" })).toEqual(rows);
  expect(summarizeAttendance(rows)).toEqual({ rate: 57.14, overall: 40 });

  const online = filterRecap(rows, { type: "online", group: "10" });
  expect(online).toHaveLength(1);
  expect(online[0]).toMatchObject({ id_peserta: 1, ...count(1, 2, 3) });

  const noGroup = filterRecap(rows, { type: "offline", group: "none" });
  expect(noGroup.map((row) => row.id_peserta)).toEqual([2]);
  expect(summarizeAttendance(noGroup)).toEqual({ rate: 0, overall: 0 });
});

test("urutan dua arah, nilai kosong tetap di akhir", () => {
  const rows = [
    { nama: "budi", rate: null },
    { nama: "Citra", rate: 100 },
    { nama: null, rate: 0 },
    { nama: "Ani", rate: 50 },
  ];
  const names = (direction) =>
    sortRows(rows, (row) => row.nama, direction).map((row) => row.nama);
  const rates = (direction) =>
    sortRows(rows, (row) => row.rate, direction).map((row) => row.rate);

  expect(names("asc")).toEqual(["Ani", "budi", "Citra", null]);
  expect(names("desc")).toEqual(["Citra", "budi", "Ani", null]);
  expect(rates("asc")).toEqual([0, 50, 100, null]);
  expect(rates("desc")).toEqual([100, 50, 0, null]);
});

test("kehadiran diurutkan menurut tipe yang tampil, kunci tab lain diabaikan", () => {
  const row = (id_peserta, all, online) => ({
    id_peserta,
    terlaksana: 2,
    persentase_hadir: all,
    online: { terlaksana: online === null ? 0 : 1, persentase_hadir: online ?? 0 },
  });
  const rows = [row(1, 50, 100), row(2, 100, null), row(3, 75, 50)];
  const ids = (key, type) =>
    sortParticipants(rows, { key, direction: "asc" }, type).map((item) => item.id_peserta);

  expect(sortParticipants(rows, null, "")).toBe(rows);
  expect(ids("persentase_hadir", "")).toEqual([1, 3, 2]);
  expect(ids("persentase_hadir", "online")).toEqual([3, 1, 2]);
  expect(ids("progress_percentage", "")).toEqual([1, 2, 3]);
});

test("terakhir buka: yang belum pernah dianggap paling lama", () => {
  const rows = ["2026-12-05T10:00:00", null, "2026-12-01T10:00:00"].map((last_opened_at) => ({
    last_opened_at,
  }));
  const sort = (direction) =>
    sortParticipants(rows, { key: "last_opened_at", direction }, "").map((row) => rows.indexOf(row));

  expect(sort("asc")).toEqual([1, 2, 0]);
  expect(sort("desc")).toEqual([0, 2, 1]);
});

test("kelas tanpa materi atau tryout dibedakan dari progress 0%", () => {
  expect(hasNoContent([{ total_materi: 0 }, { total_materi: 0 }], "materials")).toBe(true);
  expect(hasNoContent([{ total_materi: 4, materi_dibuka: 0 }], "materials")).toBe(false);
  expect(hasNoContent([{ total_soal: 0 }], "tryouts")).toBe(true);
  expect(hasNoContent([], "materials")).toBe(false);
  expect(hasNoContent([{ terlaksana: 0 }], "attendance")).toBe(false);
});

test("sesi: yang sudah dimulai, terbaru dulu, bisa disaring dan diurutkan", () => {
  const session = (id_jadwal, hadir, belum_dicatat, sudah_dimulai = true) => ({
    id_jadwal,
    tanggal_efektif: `2026-12-0${id_jadwal}`,
    waktu_mulai_efektif: "10:00:00",
    topik: id_jadwal === 1 ? null : `Topik ${id_jadwal}`,
    nama_mentor: "Budi",
    total_peserta: 10,
    hadir,
    belum_dicatat,
    sudah_dimulai,
  });
  const rows = getStartedSessions([
    session(1, 9, 0),
    session(2, 0, 10),
    session(3, 2, 6),
    session(4, 0, 0, false),
  ]);
  const ids = (list) => list.map((item) => item.id_jadwal);
  const sort = (key, direction) => ids(sortParticipants(rows, { key, direction }, ""));

  expect(ids(rows)).toEqual([3, 2, 1]);
  expect(ids(filterSessions(rows, { search: "", onlyMissing: true }))).toEqual([3, 2]);
  expect(ids(filterSessions(rows, { search: "topik 2", onlyMissing: false }))).toEqual([2]);
  expect(ids(filterSessions(rows, { search: "null", onlyMissing: false }))).toEqual([]);
  expect(sort("tanggal_efektif", "asc")).toEqual([1, 2, 3]);
  // Dihitung dari yang sudah dicatat: 2/4, 9/10; yang belum dicatat sama sekali di akhir
  expect(sort("kehadiran_sesi", "asc")).toEqual([3, 1, 2]);
  expect(sort("nama", "asc")).toEqual([3, 2, 1]);
});

test("tab rincian per jenis kelas", () => {
  const values = (item) => getDetailTabs(item).map((tab) => tab.value);
  expect(values({ isHomeroom: true, type: "class" })).toEqual([
    "attendance",
    "sessions",
    "materials",
    "tryouts",
  ]);
  expect(values({ isHomeroom: false, type: "group" })).toEqual(["attendance", "sessions"]);
  expect(values({ isHomeroom: false, type: "class" })).toEqual([]);
});

test("batas warna persentase", () => {
  expect([80, 79.99, 60, 59.99].map(getRateTone)).toEqual([
    "success",
    "warning",
    "warning",
    "danger",
  ]);
});
