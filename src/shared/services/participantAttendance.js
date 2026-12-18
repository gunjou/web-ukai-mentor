import {
  createParticipantAttendance,
  deleteParticipantAttendance,
  getParticipantAttendance,
  updateParticipantAttendance,
} from "./attendanceService";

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

