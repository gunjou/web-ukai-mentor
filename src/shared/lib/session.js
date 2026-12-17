import { getBoosterName } from "../../utils/target";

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

export function getClassName(item) {
  return (
    item.nama_kelas ||
    item.nama_kelompok ||
    item.nama_mentorship ||
    getBoosterName(item) ||
    "Tanpa nama kelas"
  );
}

export function getClassNames(session) {
  return session.classes.map(getClassName);
}
