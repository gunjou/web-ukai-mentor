import { getClassNames } from "./session";

// null = tidak tersedia. Peserta yang belum dicatat dikirim API sebagai ALPHA, maka sudah_absen diperiksa.
export function countParticipants(session) {
  const recorded = session.attendance.filter((item) => !item.isPrivate);
  if (recorded.length === 0 || recorded.some((item) => !item.participants)) {
    return null;
  }

  const counts = { HADIR: 0, IZIN: 0, SAKIT: 0, ALPHA: 0, BELUM: 0 };
  recorded
    .flatMap((item) => item.participants)
    .forEach((item) => {
      counts[item.sudah_absen ? item.status_kehadiran : "BELUM"] += 1;
    });
  return counts;
}

// Peserta semua kelas dalam sesi, urut nama. failed = kelas yang daftarnya gagal dimuat.
export function getRoster(session) {
  const names = getClassNames(session);
  const classes = session.attendance
    .map((item, index) => ({ ...item, name: names[index] }))
    .filter((item) => !item.isPrivate);

  return {
    failed: classes.filter((item) => !item.participants).map((item) => item.name),
    participants: classes
      .flatMap((item) =>
        (item.participants ?? []).map((participant) => ({
          ...participant,
          className: item.name,
        }))
      )
      .sort((a, b) => a.nama.localeCompare(b.nama, "id")),
  };
}

export function replaceParticipant(data, { id_jadwal, id_peserta }, changes) {
  return {
    ...data,
    sessions: data.sessions.map((session) => ({
      ...session,
      attendance: session.attendance.map((item) => ({
        ...item,
        participants: item.participants?.map((participant) =>
          participant.id_jadwal === id_jadwal &&
          participant.id_peserta === id_peserta
            ? { ...participant, ...changes }
            : participant
        ),
      })),
    })),
  };
}
