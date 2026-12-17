import { getParticipantAttendance } from "../../../services/attendanceService";
import { getClassParticipants } from "../../../services/participantService";

// Anggota kelompok hanya terbuka untuk admin, jadi dibaca dari daftar hadir jadwalnya (tanpa email).
export async function getParticipants({ id, rosterScheduleId }) {
  if (!rosterScheduleId) return getClassParticipants(id);
  return (await getParticipantAttendance(rosterScheduleId)).data;
}
