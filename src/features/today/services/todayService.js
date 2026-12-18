import { api } from "../../../shared/lib/api";
import {
  getMentorAttendanceStatus,
  getParticipantAttendance,
  mentorCheckIn,
  mentorCheckOut,
} from "../../../shared/services/attendanceService";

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

/*
 * Check-in/out satu kelas, mengembalikan status terbarunya (null = gagal dibaca).
 * Aman diulang: yang sudah tercatat dilewati, begitu juga check-out tanpa check-in.
 */
export async function recordMentorAttendance(idJadwal, action, evidence) {
  const [send, field] =
    action === "check-in"
      ? [mentorCheckIn, "check_in_at"]
      : [mentorCheckOut, "check_out_at"];
  const read = async () => (await getMentorAttendanceStatus(idJadwal)).data;

  const before = await read();
  if (before[field] || (action === "check-out" && !before.check_in_at)) {
    return before;
  }

  try {
    await send({ ...evidence, id_jadwal: idJadwal });
  } catch (err) {
    // Balasan gagal belum tentu tidak tersimpan, mis. koneksi putus di tengah
    const actual = await read().catch(() => null);
    if (!actual?.[field]) throw err;
    return actual;
  }
  return read().catch(() => null);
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
