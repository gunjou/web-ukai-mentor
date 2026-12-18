import {
  createParticipantAttendance,
  deleteParticipantAttendance,
  getParticipantAttendance,
} from "./attendanceService";
import { saveParticipantAttendance } from "./participantAttendance";

jest.mock("./attendanceService", () => ({
  createParticipantAttendance: jest.fn(),
  deleteParticipantAttendance: jest.fn(),
  getParticipantAttendance: jest.fn(),
  updateParticipantAttendance: jest.fn(),
}));

beforeEach(() => jest.resetAllMocks());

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
