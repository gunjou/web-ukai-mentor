import { formatClock, getClassName } from "../../../shared/lib/session";
import { formatDate } from "../../../shared/lib/week";
import { canSwap } from "./schedule";

export const SWAP_STATUS = {
  PENDING: { label: "Menunggu", tone: "warning" },
  DITERIMA: { label: "Diterima", tone: "success" },
  DITOLAK: { label: "Ditolak", tone: "danger" },
  DIBATALKAN: { label: "Dibatalkan", tone: "neutral" },
  KADALUARSA: { label: "Kedaluwarsa", tone: "neutral" },
};

export function formatSlot(date, start, end) {
  const day = formatDate(new Date(date), {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return `${day}, ${formatClock(start)}–${formatClock(end)} WIB`;
}

// group: grup jadwal dari endpoint tukar
export const formatGroupSlot = (group) =>
  formatSlot(group.tanggal, group.waktu_mulai, group.waktu_selesai);

export function describeSwap({ arah, jenis, mentor_pengaju, mentor_tujuan }) {
  const isMove = jenis === "PINDAH";
  if (arah === "masuk") {
    return `${mentor_pengaju.nama} mengajukan ${isMove ? "pindah" : "tukar"} jadwal`;
  }
  return `${isMove ? "Pindah jadwal ke" : "Tukar jadwal dengan"} ${mentor_tujuan.nama}`;
}

// Tukar dilihat dari mentor yang login. Pindah hanya punya satu jadwal.
export function getSides({ arah, jenis, grup_asal, grup_tujuan }) {
  return jenis === "TUKAR" && arah === "masuk"
    ? { current: grup_tujuan, replacement: grup_asal }
    : { current: grup_asal, replacement: grup_tujuan };
}

// Backend menandai kedaluwarsa begitu salah satu jadwalnya dimulai
export function formatDeadline({ grup_asal, grup_tujuan }, { short = false } = {}) {
  const getStart = (group) => `${group.tanggal} ${group.waktu_mulai}`;
  const first =
    grup_tujuan && getStart(grup_tujuan) < getStart(grup_asal) ? grup_tujuan : grup_asal;
  const day = formatDate(new Date(first.tanggal), {
    weekday: short ? undefined : "short",
    day: "numeric",
    month: "short",
  });
  return `${day}, ${formatClock(first.waktu_mulai)}${short ? "" : " WIB"}`;
}

export function getSwapOptions(sessions, now) {
  const getStart = (item) => `${item.tanggal_efektif} ${item.waktu_mulai_efektif}`;

  return sessions
    .filter((session) => canSwap(session, now))
    .sort((a, b) => getStart(a).localeCompare(getStart(b)))
    .map((session) => {
      const [first, ...others] = session.classes.map(getClassName);
      const slot = formatSlot(
        session.tanggal_efektif,
        session.waktu_mulai_efektif,
        session.waktu_selesai_efektif
      );
      return {
        value: session.id_jadwal,
        label: `${slot} · ${first}${others.length > 0 ? ` +${others.length}` : ""}`,
      };
    });
}

// Kandidat pindah hanya berisi mentor, tanpa jadwal
export function filterCandidates(candidates, search) {
  const words = search.trim().toLowerCase();

  return candidates.filter(({ nama_mentor, jadwal = [] }) =>
    [nama_mentor, ...jadwal.flatMap((item) => [getClassName(item), item.topik])]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(words)
  );
}
