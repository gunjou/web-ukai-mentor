import { getBoosterName } from "../../../utils/target";

const MIN_TEACHING_MINUTES = 120;

// "19:00:00" atau "2026-12-16T19:00:00" (WIB) -> menit sejak tengah malam
export function toMinutes(value) {
  const [hours, minutes] = value.split("T").pop().split(":").map(Number);
  return hours * 60 + minutes;
}

export function formatClock(value) {
  const minutes = typeof value === "number" ? value : toMinutes(value);
  return [Math.floor(minutes / 60), minutes % 60]
    .map((part) => String(part).padStart(2, "0"))
    .join(".");
}

export function formatDuration(total) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return [hours && `${hours} jam`, minutes && `${minutes} menit`]
    .filter(Boolean)
    .join(" ");
}

export function getClassNames(session) {
  return session.classes.map(
    (item) =>
      item.nama_kelas ||
      item.nama_kelompok ||
      item.nama_mentorship ||
      getBoosterName(item) ||
      "Tanpa nama kelas"
  );
}

export function getPhase(session, now) {
  if (now < toMinutes(session.waktu_mulai_efektif)) return "upcoming";
  return now <= toMinutes(session.waktu_selesai_efektif) ? "active" : "finished";
}

// Sedang berlangsung, lalu yang belum check-out, yang akan datang, dan terakhir yang selesai
export function pickSession(sessions, now) {
  return (
    sessions.find((session) => getPhase(session, now) === "active") ??
    sessions.find(
      (session) => getMentorState(session, now).state === "check-out"
    ) ??
    sessions.find((session) => getPhase(session, now) === "upcoming") ??
    sessions[sessions.length - 1]
  );
}

/*
 * Kehadiran mentor untuk satu sesi (semua kelas di jam yang sama).
 * state: private | error | waiting | check-in | teaching | check-out | done | missed
 */
export function getMentorState(session, now) {
  const recorded = session.attendance.filter((item) => !item.isPrivate);
  if (recorded.length === 0) return { state: "private" };
  if (recorded.some((item) => !item.mentor)) return { state: "error" };

  const phase = getPhase(session, now);
  const records = recorded.map((item) => item.mentor);
  const checkIns = records.map((item) => item.check_in_at).filter(Boolean).sort();
  const checkOuts = records.map((item) => item.check_out_at).filter(Boolean).sort();
  const times = {
    checkInAt: checkIns[0],
    checkOutAt: checkOuts[checkOuts.length - 1],
  };

  if (phase === "upcoming") return { state: "waiting", ...times };
  if (phase === "active" && checkIns.length < records.length) {
    return { state: "check-in", ...times };
  }
  if (checkIns.length === 0) return { state: "missed", ...times };
  if (checkOuts.length === checkIns.length) return { state: "done", ...times };

  // Aturan backend: 2 jam sejak check-in atau saat sesi selesai, mana yang lebih dulu
  const opensAt = Math.min(
    toMinutes(checkIns[checkIns.length - 1]) + MIN_TEACHING_MINUTES,
    toMinutes(session.waktu_selesai_efektif)
  );
  return { state: now >= opensAt ? "check-out" : "teaching", opensAt, ...times };
}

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

export function replaceMentor(data, idJadwal, mentor) {
  return {
    ...data,
    sessions: data.sessions.map((session) => ({
      ...session,
      attendance: session.attendance.map((item, index) =>
        session.classes[index].id_jadwal === idJadwal ? { ...item, mentor } : item
      ),
    })),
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
