import { getClassKey, isPast } from "../../../shared/lib/schedule";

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
        type: "group",
        total: null,
        groupId: item.id_kelompok,
      });
    });
  return [...groups.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "id", { numeric: true })
  );
}

// Data kelas perwalian, khusus wali kelas; backend menolak mentor lain (403). short: untuk HP
export const HOMEROOM_TABS = [
  { value: "attendance", label: "Kehadiran", short: "Kehadiran" },
  { value: "materials", label: "Progress Materi", short: "Materi" },
  { value: "tryouts", label: "Tunggakan Tryout", short: "Tryout" },
];

const SESSIONS_TAB = { value: "sessions", label: "Sesi", short: "Sesi" };

// Tab di rincian; kosong = tanpa tab
export function getDetailTabs({ isHomeroom, type }) {
  const [attendance, ...others] = HOMEROOM_TABS;
  if (isHomeroom) return [attendance, SESSIONS_TAB, ...others];
  return type === "group" ? [attendance, SESSIONS_TAB] : [];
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

const CONTENT_TOTALS = { materials: "total_materi", tryouts: "total_soal" };

// Kelas yang belum punya materi/tryout: totalnya 0 untuk semua peserta
export function hasNoContent(rows, view) {
  const key = CONTENT_TOTALS[view];
  return Boolean(key) && rows.length > 0 && rows.every((row) => !row[key]);
}

const NO_GROUP = "none";

const getGroupKey = (row) => (row.id_kelompok ? String(row.id_kelompok) : NO_GROUP);

// Pilihan filter kelompok dari isi rekap; "Belum punya kelompok" di akhir.
export function getGroupOptions(rows) {
  const names = new Map(rows.map((row) => [getGroupKey(row), row.nama_kelompok]));
  const hasNoGroup = names.delete(NO_GROUP);
  return [
    ...[...names]
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label, "id", { numeric: true })),
    ...(hasNoGroup ? [{ value: NO_GROUP, label: "Belum punya kelompok" }] : []),
  ];
}

// type: "" | "online" | "offline", hitungan baris diganti hitungan tipe itu. group "" = semua.
export function filterRecap(rows, { type, group }) {
  return rows
    .filter((row) => !group || getGroupKey(row) === group)
    .map((row) => (type ? { ...row, ...row[type] } : row));
}

// Rumusnya sama dengan ringkasan rekap di backend
export function summarizeAttendance(rows) {
  const sum = (key) => rows.reduce((total, row) => total + row[key], 0);
  const percent = (total) =>
    total ? Math.round((sum("hadir") * 10000) / total) / 100 : 0;

  return {
    rate: percent(sum("terlaksana")),
    overall: percent(sum("total_pertemuan")),
  };
}

export function searchParticipants(rows, search) {
  const keyword = search.trim().toLowerCase();
  return rows.filter((row) =>
    `${row.nama ?? ""} ${row.email ?? ""}`.toLowerCase().includes(keyword)
  );
}

// Nilai kosong (null) selalu di akhir, ke arah mana pun diurutkan
export function sortRows(rows, getValue, direction) {
  const sign = direction === "desc" ? -1 : 1;
  return [...rows].sort((rowA, rowB) => {
    const a = getValue(rowA) ?? null;
    const b = getValue(rowB) ?? null;
    if (a === null || b === null) return (a === null) - (b === null);
    const order = typeof a === "string" ? a.localeCompare(b, "id") : a - b;
    return order * sign;
  });
}

const SORT_VALUES = {
  nama: (row) => row.nama,
  persentase_hadir: (row, type) => {
    const counts = type ? row[type] : row;
    return counts?.terlaksana ? counts.persentase_hadir : null;
  },
  progress_percentage: (row) => row.progress_percentage,
  // "" = belum pernah, dianggap paling lama
  last_opened_at: (row) => row.last_opened_at ?? "",
  tanggal_efektif: (row) =>
    row.tanggal_efektif ? `${row.tanggal_efektif} ${row.waktu_mulai_efektif}` : null,
  kehadiran_sesi: (row) => {
    const recorded = getRecordedCount(row);
    return recorded > 0 ? row.hadir / recorded : null;
  },
};

/*
 * Urutan yang sama untuk tabel dan PDF. sort: { key, direction } | null, key = kunci SORT_VALUES.
 * type: lihat filterRecap; kehadiran diurutkan menurut tipe yang sedang tampil.
 */
export function sortParticipants(rows, sort, type) {
  if (!sort) return rows;
  return sortRows(rows, (row) => SORT_VALUES[sort.key](row, type), sort.direction);
}

// Peserta yang kehadirannya sudah tercatat di satu sesi
export function getRecordedCount(session) {
  return session.total_peserta - session.belum_dicatat;
}

// Hanya sesi yang sudah dimulai, terbaru dulu; jadwal mendatang ada di menu Jadwal
export function getStartedSessions(sessions) {
  return sessions.filter((session) => session.sudah_dimulai).reverse();
}

export function filterSessions(sessions, { search, onlyMissing }) {
  const keyword = search.trim().toLowerCase();
  return sessions.filter(
    (session) =>
      (!onlyMissing || session.belum_dicatat > 0) &&
      [session.topik, session.nama_mentor, session.nama_kelompok]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(keyword)
  );
}

export function getRateTone(rate) {
  if (rate >= 80) return "success";
  return rate >= LOW_RATE ? "warning" : "danger";
}
