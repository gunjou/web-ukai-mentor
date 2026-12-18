import { rescheduleSchedule } from "../../../shared/services/scheduleService";
import { getMentorAttendanceStatus } from "../../../shared/services/attendanceService";
import { getSessionCheckIn, rescheduleClasses } from "./scheduleService";

jest.mock("../../../shared/lib/api", () => ({ api: jest.fn() }));
jest.mock("../../../shared/services/attendanceService", () => ({
  getMentorAttendanceStatus: jest.fn(),
}));
jest.mock("../../../shared/services/scheduleService", () => ({
  rescheduleSchedule: jest.fn(),
}));

const classes = [{ id_jadwal: 1 }, { id_jadwal: 2 }, { id_jadwal: 3 }];
const time = { date: "2026-12-24", start: "19:00", end: "21:00" };

beforeEach(() => jest.resetAllMocks());

test("semua kelas dikirim dengan waktu yang sama", async () => {
  await rescheduleClasses(classes, time);
  expect(rescheduleSchedule.mock.calls.map(([id]) => id)).toEqual([1, 2, 3]);
  expect(rescheduleSchedule).toHaveBeenLastCalledWith(3, {
    tanggal_reschedule: "2026-12-24",
    waktu_mulai_reschedule: "19:00:00",
    waktu_selesai_reschedule: "21:00:00",
  });
});

test("gagal di tengah: berhenti dan menyebut jumlah yang sudah pindah", async () => {
  rescheduleSchedule
    .mockResolvedValueOnce({})
    .mockRejectedValueOnce(new Error("putus"));
  await expect(rescheduleClasses(classes, time)).rejects.toMatchObject({
    message: "putus",
    moved: 1,
  });
  expect(rescheduleSchedule).toHaveBeenCalledTimes(2);
});

test("check-in di salah satu kelas sudah cukup; private tidak diketahui", async () => {
  const status = (check_in_at) => ({ data: { check_in_at } });
  getMentorAttendanceStatus
    .mockResolvedValueOnce(status(null))
    .mockResolvedValueOnce(status("2026-12-03T19:02:00"));
  await expect(getSessionCheckIn({ classes })).resolves.toBe(true);
  expect(getMentorAttendanceStatus).toHaveBeenCalledTimes(2);

  getMentorAttendanceStatus.mockResolvedValue(status(null));
  await expect(getSessionCheckIn({ classes })).resolves.toBe(false);
  await expect(
    getSessionCheckIn({ classes: [{ id_jadwal: 4, id_mentorship: 1 }] })
  ).resolves.toBeNull();
});
