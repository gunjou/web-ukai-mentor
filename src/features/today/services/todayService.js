import { api } from "../../../utils/api";
import {
  getMentorAttendanceStatus,
  getParticipantAttendance,
} from "../../../services/attendanceService";

// Query kehadiran di backend tidak mencakup kelas private (404), jadi tidak diminta.
async function getClassAttendance(item) {
  if (item.id_mentorship) return { isPrivate: true };

  const [mentor, participants] = await Promise.all([
    getMentorAttendanceStatus(item.id_jadwal).catch(() => null),
    getParticipantAttendance(item.id_jadwal).catch(() => null),
  ]);

  return {
    isPrivate: false,
    mentor: mentor?.data ?? null,
    participants: participants?.data ?? null,
  };
}

// Sesi hari itu lengkap dengan kehadirannya, dan satu sesi terdekat sesudahnya.
export async function getToday(dateKey) {
  const response = await api("/jadwal/v2/group");
  const sessions = (response?.data ?? [])
    .filter((session) => Number(session.status) === 1)
    .sort((a, b) =>
      `${a.tanggal_efektif} ${a.waktu_mulai_efektif}`.localeCompare(
        `${b.tanggal_efektif} ${b.waktu_mulai_efektif}`
      )
    );

  return {
    sessions: await Promise.all(
      sessions
        .filter((session) => session.tanggal_efektif === dateKey)
        .map(async (session) => ({
          ...session,
          attendance: await Promise.all(session.classes.map(getClassAttendance)),
        }))
    ),
    next: sessions.find((session) => session.tanggal_efektif > dateKey) ?? null,
  };
}
