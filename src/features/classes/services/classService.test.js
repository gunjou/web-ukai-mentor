import { api } from "../../../shared/lib/api";
import { getAttendance, getMaterialProgress, getParticipantDetail, getSessionRecap } from "./classService";

jest.mock("../../../shared/lib/api", () => ({ api: jest.fn() }));

const row = (id_user, progress_percentage, materi_belum_dibuka) => ({
  id_user,
  progress_percentage,
  materi_belum_dibuka,
});

test("progress materi memuat semua halaman dan meringkas semuanya", async () => {
  api.mockImplementation(async (url) => {
    const page = Number(new URLSearchParams(url.split("?")[1]).get("page"));
    return { data: [row(page, page * 10, page)], meta: { total_page: 3 } };
  });

  const { rows, summary } = await getMaterialProgress({ id: "5" });
  expect(rows.map((item) => item.id_user)).toEqual([1, 2, 3]);
  expect(summary).toEqual({ average: 20, unopened: 6 });

  api.mockResolvedValue({ data: [], meta: { total_page: 0 } });
  expect(await getMaterialProgress({ id: "5" })).toEqual({
    rows: [],
    summary: { average: 0, unopened: 0 },
  });
});

test("kelompok memakai rekap semua sesi dengan filter bulan", async () => {
  api.mockResolvedValue({ data: [{ id_peserta: 1 }], meta: { total_peserta: 1 } });

  const result = await getAttendance({ id: "k9", groupId: 9, type: "group" }, "2026-10");
  expect(api).toHaveBeenLastCalledWith("/absensi/rekap/kelompok/9?bulan=2026-10");
  expect(result).toEqual({ rows: [{ id_peserta: 1 }], summary: { total_peserta: 1 } });
});

test("rincian peserta memakai alamat sesuai kelas, kelompok, dan tab", async () => {
  api.mockResolvedValue({
    data: { peserta: {}, sesi: [], summary: {}, modul: [], tryouts: [] },
  });
  const homeroom = { id: "5", type: "class" };

  await getParticipantDetail(homeroom, 7, "attendance", "2026-10");
  expect(api).toHaveBeenLastCalledWith("/absensi/rekap/kelas/5/peserta/7?bulan=2026-10");
  await getParticipantDetail({ id: "k9", groupId: 9, type: "group" }, 7, "attendance", "");
  expect(api).toHaveBeenLastCalledWith("/absensi/rekap/kelompok/9/peserta/7");
  await getParticipantDetail(homeroom, 7, "materials", "2026-10");
  expect(api).toHaveBeenLastCalledWith("/materi/progress/monitoring/7?id_paketkelas=5");
  await getParticipantDetail(homeroom, 7, "tryouts", "");
  expect(api).toHaveBeenLastCalledWith(
    "/tryout/tunggakan/monitoring?id_paketkelas=5&id_user=7"
  );
});

test("sesi kelompok memakai alamat kelompok dan filter bulan", async () => {
  api.mockResolvedValue({ data: [], meta: { total_sesi: 0 } });

  expect(await getSessionRecap({ id: "k9", groupId: 9, type: "group" }, "2026-10")).toEqual({
    rows: [],
    summary: { total_sesi: 0 },
  });
  expect(api).toHaveBeenLastCalledWith("/absensi/rekap/kelompok/9/sesi?bulan=2026-10");
});
