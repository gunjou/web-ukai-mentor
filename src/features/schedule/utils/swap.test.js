import {
  filterCandidates,
  formatDeadline,
  formatGroupSlot,
  getSides,
  getSwapOptions,
} from "./swap";

const session = (id, date, start, names = ["Kelas A"]) => ({
  id_jadwal: id,
  tanggal_efektif: date,
  waktu_mulai_efektif: start,
  waktu_selesai_efektif: "21:00:00",
  classes: names.map((nama_kelas) => ({ nama_kelas })),
});

test("pilihan jadwal: hanya yang belum mulai menurut WIB, urut waktu", () => {
  const options = getSwapOptions(
    [
      session(3, "2026-12-18", "08:00:00", ["Kelas A", "Kelas B"]),
      session(2, "2026-12-17", "19:30:00"),
      session(1, "2026-12-17", "19:00:00"),
    ],
    new Date("2026-12-17T19:10:00+07:00")
  );

  expect(options.map((option) => option.value)).toEqual([2, 3]);
  expect(options[1].label).toBe("Jum, 18 Des 2026, 08.00–21.00 WIB · Kelas A +1");
});

test("jam grup tanpa detik bisa dibaca", () => {
  expect(
    formatGroupSlot({ tanggal: "2026-12-17", waktu_mulai: "19:00", waktu_selesai: "21:00" })
  ).toBe("Kam, 17 Des 2026, 19.00–21.00 WIB");
});

test("cari kandidat: mentor, booster, topik, dan mentor tanpa jadwal", () => {
  const candidates = [
    { nama_mentor: "Sari", jadwal: [{ nama_booster: "Klinis", topik: "Farmakologi" }] },
    { nama_mentor: "Budi" },
  ];

  expect(filterCandidates(candidates, "farma")).toEqual([candidates[0]]);
  expect(filterCandidates(candidates, "KLINIS")).toEqual([candidates[0]]);
  expect(filterCandidates(candidates, " budi ")).toEqual([candidates[1]]);
  expect(filterCandidates(candidates, "")).toHaveLength(2);
});

test("jadwal awal mengikuti arah, batas jawab mengikuti jadwal paling awal", () => {
  const grup_asal = { tanggal: "2026-12-18", waktu_mulai: "19:00" };
  const grup_tujuan = { tanggal: "2026-12-18", waktu_mulai: "08:00" };

  expect(getSides({ jenis: "TUKAR", arah: "masuk", grup_asal, grup_tujuan })).toEqual({
    current: grup_tujuan,
    replacement: grup_asal,
  });
  expect(getSides({ jenis: "TUKAR", arah: "keluar", grup_asal, grup_tujuan })).toEqual({
    current: grup_asal,
    replacement: grup_tujuan,
  });
  expect(getSides({ jenis: "PINDAH", arah: "masuk", grup_asal, grup_tujuan: null })).toEqual({
    current: grup_asal,
    replacement: null,
  });
  expect(formatDeadline({ grup_asal, grup_tujuan })).toBe("Jum, 18 Des, 08.00 WIB");
  expect(formatDeadline({ grup_asal, grup_tujuan }, { short: true })).toBe("18 Des, 08.00");
  expect(formatDeadline({ grup_asal, grup_tujuan: null })).toBe("Jum, 18 Des, 19.00 WIB");
});
