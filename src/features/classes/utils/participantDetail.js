import { formatDate } from "../../../shared/lib/week";

const ABSENT = ["ALPHA", "IZIN", "SAKIT"];

// Waktu dari backend sudah WIB, jadi dibaca dari teksnya supaya tidak digeser zona perangkat
export function formatDay(value, options = { day: "numeric", month: "short", year: "numeric" }) {
  return formatDate(new Date(String(value).slice(0, 10)), options);
}

// null bila bukan nomor HP Indonesia. Backend sudah merapikan nomor ke 08xx.
export function getWhatsAppUrl(phone) {
  return /^08\d{7,12}$/.test(phone ?? "") ? `https://wa.me/62${phone.slice(1)}` : null;
}

/*
 * Bentuk yang sama untuk tiga tab: { summary, groups, all }
 * groups: yang perlu perhatian, [{ title, items }] tanpa yang kosong. all: semuanya.
 */
export function toAttendanceDetail({ peserta, sesi }) {
  const newestFirst = [...sesi].reverse();
  const pick = (statuses) => newestFirst.filter((item) => statuses.includes(item.status_kehadiran));

  return {
    summary: peserta,
    groups: withItems([
      { title: "Tidak hadir", items: pick(ABSENT) },
      { title: "Belum dicatat", items: pick(["BELUM_DICATAT"]) },
    ]),
    all: newestFirst,
  };
}

export function toMaterialDetail({ summary, modul }) {
  const all = modul.flatMap(({ nama_modul, materi }) =>
    materi.map((item) => ({ ...item, nama_modul }))
  );
  const opened = all.map((item) => item.last_opened_at).filter(Boolean).sort();

  return {
    summary: { ...summary, last_opened_at: opened.at(-1) ?? null },
    groups: withItems(
      modul.map(({ nama_modul, materi }) => ({
        title: nama_modul,
        items: materi.filter((item) => !item.sudah_dibuka),
      }))
    ),
    all,
  };
}

export function toTryoutDetail({ summary, tryouts }) {
  const unfinished = tryouts.filter((item) => item.tunggakan > 0);

  return {
    summary,
    groups: withItems([
      { title: "Masih bisa dikerjakan", items: unfinished.filter((item) => !item.sudah_berakhir) },
      { title: "Sudah berakhir", items: unfinished.filter((item) => item.sudah_berakhir) },
    ]),
    all: tryouts,
  };
}

function withItems(groups) {
  return groups.filter((group) => group.items.length > 0);
}
