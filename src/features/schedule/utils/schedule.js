import { getClassName } from "../../../shared/lib/session";
import { getClassFilterKey } from "../../../utils/target";

export function getMonthDays(month) {
  const [year, number] = month.split("-").map(Number);
  const total = new Date(Date.UTC(year, number, 0)).getUTCDate();

  return {
    // Kotak kosong sebelum tanggal 1, minggu dimulai Senin
    offset: (new Date(`${month}-01`).getUTCDay() + 6) % 7,
    days: Array.from(
      { length: total },
      (_, index) => `${month}-${String(index + 1).padStart(2, "0")}`
    ),
  };
}

export function shiftMonth(month, distance) {
  const [year, number] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number - 1 + distance, 1))
    .toISOString()
    .slice(0, 7);
}

export function isRescheduled(session) {
  return Boolean(
    session.tanggal_reschedule ||
      session.waktu_mulai_reschedule ||
      session.waktu_selesai_reschedule
  );
}

// "YYYY-MM-DD HH:MM:SS" WIB, bisa dibandingkan langsung sebagai teks
function getWibStamp(now) {
  return now.toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" });
}

export function isPast(date, time, now = new Date()) {
  return `${date} ${time}` < getWibStamp(now);
}

/*
 * upcoming | done (lewat, mentor check-in) | missed (lewat, tanpa check-in)
 * | past (lewat, check-in belum atau tidak bisa diketahui)
 */
export function getState(session, now) {
  if (!isPast(session.tanggal_efektif, session.waktu_selesai_efektif, now)) {
    return "upcoming";
  }
  if (session.checkedIn == null) return "past";
  return session.checkedIn ? "done" : "missed";
}

// Yang belum pasti ikut dikunci, supaya jadwal terlaksana tidak bisa terpindah
export function canReschedule(session, now) {
  return ["upcoming", "missed"].includes(getState(session, now));
}

// Backend menolak tukar/pindah begitu sesi dimulai
export function canSwap(session, now) {
  return !isPast(session.tanggal_efektif, session.waktu_mulai_efektif, now);
}

// Sesi online dipindah bersama semua kelasnya; kelas offline dipindah satu per satu
export function isMovedTogether(session) {
  return session.type_pertemuan === "ONLINE" && session.classes.length > 1;
}

// Waktu ikut di kunci: sesi yang dijadwalkan ulang perlu diperiksa lagi
export function getSessionKey(session) {
  return `${session.id_jadwal}|${session.tanggal_efektif}|${session.waktu_mulai_efektif}`;
}

// Kunci pengelompokan sama dengan backend (_build_jadwal_groups)
function groupByTime(rows) {
  const groups = new Map();

  rows.forEach((row) => {
    const key = [
      row.id_mentor,
      row.type_pertemuan,
      row.tanggal_efektif,
      row.waktu_mulai_efektif,
      row.waktu_selesai_efektif,
    ].join("|");

    if (groups.has(key)) groups.get(key).classes.push(row);
    else groups.set(key, { ...row, classes: [row] });
  });
  return [...groups.values()];
}

// Sesi sendiri + jadwal kelas perwalian yang diajar mentor lain, urut waktu.
export function mergeSessions(own, homeroomRows, month) {
  const ownIds = new Set(
    own.flatMap((session) => session.classes.map((item) => item.id_jadwal))
  );

  return [
    ...own.map((session) => ({ ...session, isOwn: true })),
    ...groupByTime(
      homeroomRows.filter((row) => !ownIds.has(row.id_jadwal))
    ).map((session) => ({
      ...session,
      checkedIn: session.classes.some(
        (item) => item.status_absensi_mentor !== "BELUM_CHECK_IN"
      ),
    })),
  ]
    .filter((session) => session.tanggal_efektif.startsWith(month))
    .sort((a, b) =>
      `${a.tanggal_efektif} ${a.waktu_mulai_efektif}`.localeCompare(
        `${b.tanggal_efektif} ${b.waktu_mulai_efektif}`
      )
    );
}

export function getClassKey(item) {
  return (
    getClassFilterKey(item) ||
    (item.id_kelompok ? `k${item.id_kelompok}` : `p${item.id_mentorship}`)
  );
}

export function getClassOptions(classes) {
  const options = new Map(
    classes.map((item) => [getClassKey(item), getClassName(item)])
  );
  return [...options]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, "id", { numeric: true }));
}

export function filterSessions(sessions, { classKey, type, ownOnly }) {
  return sessions.filter(
    (session) =>
      (!type || session.type_pertemuan === type) &&
      (!ownOnly || session.isOwn) &&
      (!classKey ||
        session.classes.some((item) => getClassKey(item) === classKey))
  );
}

export function groupByDate(sessions) {
  return sessions.reduce((days, session) => {
    (days[session.tanggal_efektif] ??= []).push(session);
    return days;
  }, {});
}
