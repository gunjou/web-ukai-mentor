import {
  addEmails,
  getRateTone,
  getRecapFilename,
  getSections,
  getStudyGroups,
  mergeClasses,
  searchParticipants,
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
    { id: "2", batch: "Batch 1", isHomeroom: true, isTaught: true },
    { id: "3", batch: "", isHomeroom: true, isTaught: false },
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
    { id: "k9", name: "Kelompok 9", type: "group", rosterScheduleId: 2 },
    { id: "k10", name: "Kelompok 10", type: "group", rosterScheduleId: 3 },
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
  const rows = addEmails(
    [
      { id_peserta: 1, nama: "Ani" },
      { id_peserta: 2, nama: null },
    ],
    [{ id_peserta: 1, email: "satu@contoh.id" }]
  );

  expect(searchParticipants(rows, " SATU@ ")).toEqual([rows[0]]);
  expect(searchParticipants(rows, "")).toHaveLength(2);
  expect(searchParticipants(rows, "undefined")).toHaveLength(0);
});

test("batas warna persentase dan nama file PDF", () => {
  expect([80, 79.99, 60, 59.99].map(getRateTone)).toEqual([
    "success",
    "warning",
    "warning",
    "danger",
  ]);
  expect(getRecapFilename("Kelas A/1", "")).toBe("rekap_kehadiran_kelas_a_1_all.pdf");
});
