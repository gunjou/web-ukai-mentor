import { getClassFilterKey } from "./target";

export function formatTime(time) {
  return time ? String(time).slice(0, 5) : "-";
}

export function formatScheduleDate(date) {
  if (!date) return "-";
  const parsedDate = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsedDate.getTime())) return date;
  return parsedDate.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function getMeetingType(schedule) {
  return (schedule?.type_pertemuan || "OFFLINE").toUpperCase();
}

export function getScheduleDate(schedule) {
  return (
    schedule?.tanggal_efektif ||
    schedule?.tanggal_reschedule ||
    schedule?.tanggal ||
    null
  );
}

export function getScheduleStartTime(schedule) {
  return (
    schedule?.waktu_mulai_efektif ||
    schedule?.waktu_mulai_reschedule ||
    schedule?.waktu_mulai ||
    null
  );
}

export function getScheduleEndTime(schedule) {
  return (
    schedule?.waktu_selesai_efektif ||
    schedule?.waktu_selesai_reschedule ||
    schedule?.waktu_selesai ||
    null
  );
}

export function isRescheduled(schedule) {
  return Boolean(
    schedule?.tanggal_reschedule ||
      schedule?.waktu_mulai_reschedule ||
      schedule?.waktu_selesai_reschedule
  );
}

// "YYYY-MM-DD HH:MM:SS" WIB, bisa dibandingkan langsung sebagai teks
function getWibStamp(now) {
  return now.toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" });
}

export function isPast(date, time, now = new Date()) {
  return `${date} ${time}` < getWibStamp(now);
}

export function getClassKey(item) {
  return (
    getClassFilterKey(item) ||
    (item.id_kelompok ? `k${item.id_kelompok}` : `p${item.id_mentorship}`)
  );
}
