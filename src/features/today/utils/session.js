import { toMinutes } from "../../../shared/lib/session";

const MIN_TEACHING_MINUTES = 120;

export function formatDuration(total) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return [hours && `${hours} jam`, minutes && `${minutes} menit`]
    .filter(Boolean)
    .join(" ");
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

