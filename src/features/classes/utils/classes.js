import { getClassKey, isPast } from "../../schedule/utils/schedule";

// Kelas perwalian di depan. taught: kelas & booster yang diampu, homeroom: kelas perwalian.
export function mergeClasses(taught, homeroom) {
  const taughtById = new Map(taught.map((item) => [item.id_paketkelas, item]));
  const homeroomIds = new Set(homeroom.map((item) => item.id_paketkelas));

  return [
    ...homeroom,
    ...taught.filter((item) => !homeroomIds.has(item.id_paketkelas)),
  ].map((item) => ({
    id: String(item.id_paketkelas),
    name: item.nama_kelas,
    batch: taughtById.get(item.id_paketkelas)?.nama_batch ?? "",
    isHomeroom: homeroomIds.has(item.id_paketkelas),
    isTaught: taughtById.has(item.id_paketkelas),
    type: item.id_booster ? "booster" : "class",
    // Hanya booster yang jumlahnya ikut dikirim di daftar
    total: item.jumlah_peserta ?? null,
  }));
}

// Kelompok belajar yang punya jadwal dengan mentor ini, urut nama.
export function getStudyGroups(sessions) {
  const groups = new Map();

  sessions
    .filter((session) => Number(session.status) === 1)
    .flatMap((session) => session.classes)
    .filter((item) => item.id_kelompok)
    .forEach((item) => {
      groups.set(getClassKey(item), {
        id: getClassKey(item),
        name: item.nama_kelompok,
        batch: "",
        isHomeroom: false,
        isTaught: true,
        type: "group",
        total: null,
        groupId: item.id_kelompok,
      });
    });
  return [...groups.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "id", { numeric: true })
  );
}

export const LOW_RATE = 60;

/*
 * rate null = belum ada sesi terlaksana.
 * ranked: semua peserta, kehadiran terendah dulu; tone null = belum punya sesi terlaksana.
 */
export function summarizeRecap({ data, meta }) {
  const started = data
    .filter((row) => row.terlaksana > 0)
    .sort((a, b) => a.persentase_hadir - b.persentase_hadir);

  return {
    total: meta.total_peserta,
    rate: started.length > 0 ? meta.persentase_hadir_kelas : null,
    ranked: [
      ...started.map((row) => ({ ...row, tone: getRateTone(row.persentase_hadir) })),
      ...data
        .filter((row) => !row.terlaksana)
        .map((row) => ({ ...row, tone: null })),
    ],
  };
}

// { [id]: { past, total, next } }, id sama dengan id kelas, kelompok, dan booster di sini.
export function summarizeSessions(sessions, now) {
  const result = {};
  const sorted = sessions.filter((session) => Number(session.status) === 1).sort((a, b) =>
    `${a.tanggal_efektif} ${a.waktu_mulai_efektif}`.localeCompare(
      `${b.tanggal_efektif} ${b.waktu_mulai_efektif}`
    )
  );

  sorted.forEach((session) => {
    const ids = new Set(session.classes.map(getClassKey));
    ids.forEach((id) => {
      const entry = (result[id] ??= { past: 0, total: 0, next: null });
      entry.total += 1;
      if (isPast(session.tanggal_efektif, session.waktu_selesai_efektif, now)) {
        entry.past += 1;
      }
      if (!isPast(session.tanggal_efektif, session.waktu_mulai_efektif, now)) {
        entry.next ??= session;
      }
    });
  });
  return result;
}

const SECTIONS = [
  {
    key: "homeroom",
    title: "Kelas perwalian",
    pageSize: 4,
    includes: (item) => item.isHomeroom,
  },
  {
    key: "taught",
    title: "Kelas yang diajar",
    pageSize: 6,
    includes: (item) => item.type === "class" && !item.isHomeroom,
  },
  {
    key: "group",
    title: "Kelompok",
    pageSize: 6,
    includes: (item) => item.type === "group",
  },
  {
    key: "booster",
    title: "Booster",
    pageSize: 6,
    includes: (item) => item.type === "booster",
  },
];

// Bagian di tab yang aktif. items = isi halaman yang tampil; bagian kosong tidak ikut.
export function getSections(classes, { type, search, pages }) {
  const keyword = search.trim().toLowerCase();
  const found = classes.filter(
    (item) =>
      item.type === type &&
      `${item.name} ${item.batch}`.toLowerCase().includes(keyword)
  );

  return SECTIONS.map(({ includes, ...section }) => {
    const items = found.filter(includes);
    const page = pages[section.key] ?? 1;
    return {
      ...section,
      page,
      total: items.length,
      items: items.slice((page - 1) * section.pageSize, page * section.pageSize),
    };
  }).filter((section) => section.total > 0);
}

// Rata-rata dari persentase tiap peserta, sama dengan ringkasan tunggakan dari backend
export function summarizeMaterials(rows) {
  const sum = (key) => rows.reduce((total, row) => total + Number(row[key] ?? 0), 0);

  return {
    average: rows.length ? Math.round((sum("progress_percentage") / rows.length) * 100) / 100 : 0,
    unopened: sum("materi_belum_dibuka"),
  };
}

// Rekap kelas dari backend tidak memuat email
export function addEmails(recap, participants) {
  const emails = new Map(
    participants.map((item) => [item.id_peserta, item.email])
  );
  return recap.map((row) => ({ ...row, email: emails.get(row.id_peserta) }));
}

export function searchParticipants(rows, search) {
  const keyword = search.trim().toLowerCase();
  return rows.filter((row) =>
    `${row.nama ?? ""} ${row.email ?? ""}`.toLowerCase().includes(keyword)
  );
}

export function getRateTone(rate) {
  if (rate >= 80) return "success";
  return rate >= LOW_RATE ? "warning" : "danger";
}

export function getRecapFilename(className, month) {
  const slug = className.toLowerCase().replace(/[^a-z0-9]+/g, "_");
  return `rekap_kehadiran_${slug}_${month || "all"}.pdf`;
}
