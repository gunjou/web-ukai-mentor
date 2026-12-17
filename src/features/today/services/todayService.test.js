import {
  createParticipantAttendance,
  deleteParticipantAttendance,
  getMentorAttendanceStatus,
  getParticipantAttendance,
  mentorCheckIn,
  mentorCheckOut,
} from "../../../services/attendanceService";
import { recordMentorAttendance, saveParticipantAttendance } from "./todayService";

jest.mock("../../../services/attendanceService", () => ({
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

const participant = { id_jadwal: 5, id_peserta: 9, sudah_absen: false };

test("kehadiran peserta: gagal dibalas tetapi tersimpan dianggap berhasil", async () => {
  const actual = { ...participant, sudah_absen: true, status_kehadiran: "IZIN" };
  createParticipantAttendance.mockRejectedValue(new Error("400"));
  getParticipantAttendance.mockResolvedValue({ data: [actual] });

  await expect(saveParticipantAttendance(participant, "IZIN")).resolves.toEqual({
    changes: actual,
    error: null,
  });
  const other = await saveParticipantAttendance(participant, "HADIR");
  expect(other.error.message).toBe("400");
});

test("kehadiran peserta: hapus gagal dan data tak terbaca tetap error", async () => {
  const recorded = { ...participant, sudah_absen: true, id_absensi_peserta: 3 };
  deleteParticipantAttendance.mockRejectedValue(new Error("putus"));
  getParticipantAttendance.mockRejectedValue(new Error("putus"));

  const result = await saveParticipantAttendance(recorded, null);
  expect(result.changes).toBeNull();
  expect(result.error.message).toBe("putus");
});
