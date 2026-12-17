import { summarize } from "./attendancePdf";

jest.mock("jspdf", () => jest.fn());
jest.mock("jspdf-autotable", () => jest.fn());

test("yang belum dicatat tidak dihitung Alpha", () => {
  const rows = [
    { sudah_absen: true, status_kehadiran: "HADIR" },
    { sudah_absen: true, status_kehadiran: "ALPHA" },
    { sudah_absen: false, status_kehadiran: "ALPHA" },
  ];
  expect(summarize(rows)).toEqual([
    ["Total Peserta", 3],
    ["Hadir", 1],
    ["Izin", 0],
    ["Sakit", 0],
    ["Alpha", 1],
    ["Belum dicatat", 1],
  ]);
});
