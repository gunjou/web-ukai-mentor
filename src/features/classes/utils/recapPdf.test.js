import { getRecapReport } from "./recapPdf";

jest.mock("jspdf", () => jest.fn());
jest.mock("jspdf-autotable", () => jest.fn());

test("isi PDF progress materi dan tunggakan tryout", () => {
  const materials = getRecapReport(
    "materials",
    [{ nama: "Ani", no_hp: "0812", materi_dibuka: 3, materi_belum_dibuka: 1, total_materi: 4, progress_percentage: 75 }],
    { average: 75, unopened: 1 }
  );
  expect(materials.body).toEqual([[1, "Ani", "0812", "3", "1", "4", "75%"]]);
  expect(materials.head).toHaveLength(materials.body[0].length);

  const tryouts = getRecapReport(
    "tryouts",
    [{ nama: null, no_hp: null, soal_dikerjakan: 0, tunggakan: 1200, total_soal: 1200, progress_percentage: 0 }],
    { rata_progress: 0, total_tunggakan: 1200 }
  );
  expect(tryouts.body).toEqual([[1, "-", "-", "0", "1.200", "1.200", "0%"]]);
  expect(tryouts.cards).toEqual([
    ["Total Peserta", "1"],
    ["Soal Belum Dikerjakan", "1.200"],
    ["Rata-rata Progress", "0%"],
  ]);
});

test("isi PDF kehadiran mengikuti urutan baris", () => {
  const counts = {
    total_pertemuan: 4,
    terlaksana: 2,
    hadir: 1,
    izin: 0,
    sakit: 0,
    alpha: 1,
    persentase_hadir: 50,
    persentase_keseluruhan: 25,
  };
  const empty = { ...counts, total_pertemuan: 0 };
  const rows = ["Citra", "Ani"].map((nama) => ({ nama, ...counts, online: counts, offline: empty }));
  const { head, body, cards } = getRecapReport("attendance", rows, { rate: 50, overall: 25 });

  expect(body).toEqual([
    [1, "Citra", "-", "2/4", "1", "0", "0", "1", "1/2", "-", "50%", "25%"],
    [2, "Ani", "-", "2/4", "1", "0", "0", "1", "1/2", "-", "50%", "25%"],
  ]);
  expect(head).toHaveLength(body[0].length);
  expect(cards[2]).toEqual(["Kehadiran (Terlaksana)", "50%"]);
  expect(getRecapReport("groupAttendance", rows, { rate: 50, overall: 25 }).body).toEqual(body);
});
