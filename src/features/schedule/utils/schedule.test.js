import {
  canReschedule,
  filterSessions,
  getClassOptions,
  getMonthDays,
  getState,
  mergeSessions,
  shiftMonth,
} from "./schedule";

function row(id, changes) {
  return {
    id_jadwal: id,
    id_mentor: 9,
    id_paketkelas: id,
    nama_kelas: `Kelas ${id}`,
    type_pertemuan: "ONLINE",
    tanggal_efektif: "2026-12-17",
    waktu_mulai_efektif: "19:00:00",
    waktu_selesai_efektif: "21:00:00",
    ...changes,
  };
}

const own = [
  { ...row(1, { id_mentor: 5 }), classes: [row(1), { id_jadwal: 4, id_booster: 1, nama_booster: "Klinis" }] },
  { ...row(8, { id_mentor: 5, tanggal_efektif: "2026-11-30" }), classes: [row(8)] },
];

test("bulan: awal Senin, kabisat, dan pergantian tahun", () => {
  expect(getMonthDays("2026-12").offset).toBe(1);
  expect(getMonthDays("2026-12").days).toHaveLength(31);
  expect(getMonthDays("2026-11").offset).toBe(6);
  expect(getMonthDays("2028-02").days).toHaveLength(29);
  expect(shiftMonth("2026-12", 1)).toBe("2027-01");
  expect(shiftMonth("2026-01", -1)).toBe("2025-12");
});

test("status sesi: baru dinilai setelah jam selesai menurut WIB", () => {
  const before = new Date("2026-12-17T20:59:59+07:00");
  const after = new Date("2026-12-17T21:00:01+07:00");
  const state = (checkedIn, now) => getState({ ...row(1), checkedIn }, now);

  expect(state(true, before)).toBe("upcoming");
  expect(state(true, after)).toBe("done");
  expect(state(false, after)).toBe("missed");
  expect(state(undefined, after)).toBe("past");
  // Masih 17 Desember di UTC, sudah tanggal 18 di WIB
  expect(state(true, new Date("2026-12-17T18:00:00Z"))).toBe("done");
});

test("jadwalkan ulang: hanya yang belum lewat atau tidak terlaksana", () => {
  const after = new Date("2026-12-18T08:00:00+07:00");
  const allowed = (checkedIn) => canReschedule({ ...row(1), checkedIn }, after);

  expect([allowed(false), allowed(true), allowed(null)]).toEqual([true, false, false]);
  expect(canReschedule(row(1), new Date("2026-12-17T08:00:00+07:00"))).toBe(true);
});

test("jadwal perwalian digabung per mentor, tanpa menggandakan jadwal sendiri", () => {
  const sessions = mergeSessions(
    own,
    [
      row(1, { id_mentor: 5 }),
      row(2),
      row(3),
      row(6, { id_mentor: 10, waktu_mulai_efektif: "08:00:00" }),
    ],
    "2026-12"
  );
  expect(
    sessions.map((item) => [Boolean(item.isOwn), item.classes.map((c) => c.id_jadwal)])
  ).toEqual([
    [false, [6]],
    [true, [1, 4]],
    [false, [2, 3]],
  ]);
});

test("filter membaca kelas di dalam sesi, termasuk booster", () => {
  const sessions = mergeSessions(own, [row(2, { type_pertemuan: "OFFLINE" })], "2026-12");
  const ids = (filters) => filterSessions(sessions, filters).map((item) => item.id_jadwal);

  expect(getClassOptions(own[0].classes)).toEqual([
    { value: "1", label: "Kelas 1" },
    { value: "b1", label: "Klinis (Booster)" },
  ]);
  expect(ids({ classKey: "b1" })).toEqual([1]);
  expect(ids({ type: "OFFLINE" })).toEqual([2]);
  expect(ids({ ownOnly: true })).toEqual([1]);
  expect(ids({ classKey: "1", type: "OFFLINE" })).toEqual([]);
});
