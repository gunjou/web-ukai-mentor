import {
  getMentorAttendanceStatus,
  mentorCheckIn,
  mentorCheckOut,
} from "../../../shared/services/attendanceService";
import { recordMentorAttendance } from "./todayService";

jest.mock("../../../shared/services/attendanceService", () => ({
  createParticipantAttendance: jest.fn(),
  deleteParticipantAttendance: jest.fn(),
  getMentorAttendanceStatus: jest.fn(),
  getParticipantAttendance: jest.fn(),
  mentorCheckIn: jest.fn(),
  mentorCheckOut: jest.fn(),
}));

const none = { check_in_at: null, check_out_at: null };
const checkedIn = { ...none, check_in_at: "2026-12-16T19:05:00" };

// Status yang dibaca server, berurutan
function serverStatus(...statuses) {
  statuses.forEach((data) =>
    getMentorAttendanceStatus.mockResolvedValueOnce({ data })
  );
}

beforeEach(() => jest.resetAllMocks());

test("mengirim bukti lalu mengembalikan status terbaru", async () => {
  serverStatus(none, checkedIn);
  await expect(
    recordMentorAttendance(5, "check-in", { accuracy: 9 })
  ).resolves.toEqual(checkedIn);
  expect(mentorCheckIn).toHaveBeenCalledWith({ id_jadwal: 5, accuracy: 9 });
});

test("yang sudah check-in dan check-out tanpa check-in dilewati", async () => {
  serverStatus(checkedIn, none);
  await recordMentorAttendance(5, "check-in");
  await recordMentorAttendance(5, "check-out");
  expect(mentorCheckIn).not.toHaveBeenCalled();
  expect(mentorCheckOut).not.toHaveBeenCalled();
});

test("balasan gagal: berhasil bila ternyata tersimpan, selain itu error", async () => {
  mentorCheckIn.mockRejectedValue(new Error("putus"));
  serverStatus(none, checkedIn);
  await expect(recordMentorAttendance(5, "check-in")).resolves.toEqual(checkedIn);
  serverStatus(none, none);
  await expect(recordMentorAttendance(5, "check-in")).rejects.toThrow("putus");
});
