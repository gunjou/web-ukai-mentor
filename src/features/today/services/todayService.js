import { api } from "../../../utils/api";
import {
  createParticipantAttendance,
  deleteParticipantAttendance,
  getMentorAttendanceStatus,
  getParticipantAttendance,
  mentorCheckIn,
  mentorCheckOut,
  updateParticipantAttendance,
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

async function sendParticipantAttendance(participant, status) {
  const { id_jadwal, id_peserta, id_absensi_peserta, sudah_absen } = participant;

  if (status === null) {
    await deleteParticipantAttendance(id_absensi_peserta);
    return {
      sudah_absen: false,
      status_kehadiran: "ALPHA",
      id_absensi_peserta: null,
      check_in_at: null,
    };
  }

  const response = sudah_absen
    ? await updateParticipantAttendance(id_absensi_peserta, {
        status_kehadiran: status,
      })
    : await createParticipantAttendance({
        id_jadwal,
        id_peserta,
        status_kehadiran: status,
      });
  return {
    sudah_absen: true,
    status_kehadiran: status,
    id_absensi_peserta: response.data.id_absensi_peserta,
  };
}

/*
 * status null = hapus catatan. changes = isi terbaru peserta itu (null = tidak diketahui),
 * error = null bila tersimpan.
 */
export async function saveParticipantAttendance(participant, status) {
  try {
    return {
      changes: await sendParticipantAttendance(participant, status),
      error: null,
    };
  } catch (error) {
    // Balasan gagal belum tentu tidak tersimpan (backend sebelum 2026-12-10 membalas
    // 400 setelah menyimpan; koneksi juga bisa putus di tengah), jadi cek data sebenarnya.
    const actual = await getParticipantAttendance(participant.id_jadwal)
      .then(({ data }) =>
        data.find((item) => item.id_peserta === participant.id_peserta)
      )
      .catch(() => null);
    const saved =
      actual && (actual.sudah_absen ? actual.status_kehadiran : null) === status;
    return { changes: actual ?? null, error: saved ? null : error };
  }
}

// Daftar peserta tiap kelas dalam sesi, tanpa status mentor. participants null = gagal dimuat.
export function getSessionParticipants(classes) {
  return Promise.all(
    classes.map(async (item) => {
      if (item.id_mentorship) return { isPrivate: true };
      const response = await getParticipantAttendance(item.id_jadwal).catch(
        () => null
      );
      return { isPrivate: false, participants: response?.data ?? null };
    })
  );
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
