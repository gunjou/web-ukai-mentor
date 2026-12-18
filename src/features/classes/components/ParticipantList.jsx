import { useState } from "react";
import { WhatsappLogoIcon } from "@phosphor-icons/react";

import Badge from "../../../shared/ui/Badge";
import DataTable from "../../../shared/ui/DataTable";
import EmptyState from "../../../shared/ui/EmptyState";
import Pagination from "../../../shared/ui/Pagination";
import { formatTime } from "../../../shared/lib/schedule";
import { getRateTone, getRecordedCount } from "../utils/classes";
import { formatDay, getWhatsAppUrl } from "../utils/participantDetail";

const PAGE_SIZE = 20;

const name = {
  key: "nama",
  header: "Peserta",
  sortable: true,
  render: (row, onSelect) => (
    <span className="min-w-0">
      {onSelect ? (
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => onSelect(row)}
          className="block w-full break-words text-right font-bold underline decoration-line decoration-2 underline-offset-4 hover:decoration-accent lg:text-left"
        >
          {row.nama || "-"}
        </button>
      ) : (
        <b className="block break-words">{row.nama || "-"}</b>
      )}
      {row.email && (
        <span className="block break-all text-[13px] text-fg-muted">{row.email}</span>
      )}
    </span>
  ),
};

const nameWithGroup = {
  ...name,
  render: (row, onSelect) => (
    <span className="min-w-0">
      {name.render(row, onSelect)}
      {row.id_kelompok ? (
        <span className="block break-words text-[13px] text-fg-muted">
          {row.nama_kelompok}
        </span>
      ) : (
        <span className="mt-1 block">
          <Badge>Belum punya kelompok</Badge>
        </span>
      )}
    </span>
  ),
};

const MISSING_COLUMN = {
  key: "belum_dicatat",
  header: "Belum dicatat",
  align: "right",
  render: (row) =>
    row.belum_dicatat ? (
      <b className="text-warning-text">{row.belum_dicatat}</b>
    ) : (
      row.belum_dicatat
    ),
};

// Rekap kelas perwalian dan kelompok, dari backend
const RECAP_COLUMNS = [
  {
    key: "persentase_hadir",
    header: "Kehadiran",
    align: "right",
    sortable: true,
    render: (row) =>
      row.terlaksana ? (
        <Badge tone={getRateTone(row.persentase_hadir)}>{row.persentase_hadir}%</Badge>
      ) : (
        "-"
      ),
  },
  {
    key: "hadir",
    header: "Hadir",
    align: "right",
    render: (row) => `${row.hadir}/${row.terlaksana}`,
  },
  { key: "izin", header: "Izin", align: "right" },
  { key: "sakit", header: "Sakit", align: "right" },
  {
    key: "alpha",
    header: "Alpha",
    align: "right",
    render: (row) =>
      row.alpha ? <b className="text-danger-text">{row.alpha}</b> : row.alpha,
  },
  MISSING_COLUMN,
  {
    key: "persentase_keseluruhan",
    header: "Semua jadwal",
    align: "right",
    render: (row) =>
      row.total_pertemuan
        ? `${row.persentase_keseluruhan}% dari ${row.total_pertemuan}`
        : "-",
  },
];

// Jumlah hanya berarti bila ada peserta yang sudah dicatat
const sessionCount = (key, header) => ({
  key,
  header,
  align: "right",
  render: (row) => (getRecordedCount(row) > 0 ? row[key] : "-"),
});

const SESSION_COLUMNS = [
  {
    key: "tanggal_efektif",
    header: "Tanggal",
    sortable: true,
    render: (row) => (
      <span className="min-w-0 lg:whitespace-nowrap">
        <b className="block">
          {formatDay(row.tanggal_efektif, {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </b>
        <span className="block text-[13px] text-fg-muted">
          {formatTime(row.waktu_mulai_efektif)} ·{" "}
          {row.type_pertemuan === "ONLINE" ? "Online" : "Offline"}
        </span>
      </span>
    ),
  },
  {
    key: "topik",
    header: "Sesi",
    render: (row) => (
      <span className="min-w-0">
        <b className="block break-words">{row.topik?.trim() || "Tanpa topik"}</b>
        <span className="block break-words text-[13px] text-fg-muted">
          {[row.nama_mentor, row.nama_kelompok].filter(Boolean).join(" · ")}
        </span>
        {row.belum_dicatat > 0 && !row.mentor_check_in && (
          <span className="block text-[13px] text-warning-text">Mentor tidak check-in</span>
        )}
      </span>
    ),
  },
  {
    key: "kehadiran_sesi",
    header: "Hadir",
    align: "right",
    sortable: true,
    render: (row) => {
      const recorded = getRecordedCount(row);
      return recorded > 0 ? `${row.hadir}/${recorded}` : "-";
    },
  },
  sessionCount("izin", "Izin"),
  sessionCount("sakit", "Sakit"),
  sessionCount("alpha", "Alpha"),
  MISSING_COLUMN,
];

const EMAIL_COLUMNS = [
  { ...name, render: (row) => <b className="min-w-0 break-words">{row.nama || "-"}</b> },
  {
    key: "email",
    header: "Email",
    render: (row) => <span className="min-w-0 break-all">{row.email || "-"}</span>,
  },
];

const percent = {
  key: "progress_percentage",
  header: "Progress",
  align: "right",
  sortable: true,
  render: (row) => <b>{row.progress_percentage}%</b>,
};

const contact = {
  key: "no_hp",
  header: "Kontak",
  render: (row) => {
    const whatsApp = getWhatsAppUrl(row.no_hp);
    if (!whatsApp) return <span className="min-w-0 break-words">{row.no_hp || "-"}</span>;
    return (
      <a
        href={whatsApp}
        target="_blank"
        rel="noreferrer"
        aria-label={`WhatsApp ${row.nama || "peserta"}, ${row.no_hp}`}
        className="inline-flex min-h-8 items-center gap-1.5 whitespace-nowrap tabular-nums underline decoration-line decoration-2 underline-offset-4 hover:decoration-accent"
      >
        <WhatsappLogoIcon size={16} aria-hidden="true" />
        {row.no_hp}
      </a>
    );
  },
};

const MATERIAL_COLUMNS = [
  name,
  contact,
  percent,
  {
    key: "materi_dibuka",
    header: "Dibuka",
    align: "right",
    render: (row) => `${row.materi_dibuka}/${row.total_materi}`,
  },
  { key: "materi_belum_dibuka", header: "Belum dibuka", align: "right" },
  {
    key: "last_opened_at",
    header: "Terakhir buka",
    align: "right",
    sortable: true,
    render: (row) =>
      row.last_opened_at ? (
        <span className="whitespace-nowrap">{formatDay(row.last_opened_at)}</span>
      ) : (
        <span className="text-fg-muted">Belum pernah</span>
      ),
  },
];

const TRYOUT_COLUMNS = [
  name,
  contact,
  percent,
  {
    key: "soal_dikerjakan",
    header: "Dikerjakan",
    align: "right",
    render: (row) => `${row.soal_dikerjakan}/${row.total_soal}`,
  },
  { key: "tunggakan", header: "Tunggakan", align: "right" },
];

const PARTICIPANT_EMPTY = {
  title: "Belum ada peserta",
  description: "Peserta aktif akan tampil di sini.",
};

const VIEWS = {
  list: { label: "Daftar peserta", columns: EMAIL_COLUMNS, rowKey: "id_peserta" },
  attendance: {
    label: "Rekap kehadiran peserta",
    columns: [nameWithGroup, ...RECAP_COLUMNS],
    rowKey: "id_peserta",
  },
  // Satu kelompok: nama kelompoknya sama di semua baris
  groupAttendance: {
    label: "Rekap kehadiran peserta",
    columns: [name, ...RECAP_COLUMNS],
    rowKey: "id_peserta",
  },
  sessions: {
    label: "Kehadiran per sesi",
    columns: SESSION_COLUMNS,
    rowKey: "id_jadwal",
    empty: {
      title: "Belum ada sesi",
      description: "Sesi tampil di sini setelah dimulai.",
    },
  },
  materials: {
    label: "Progress materi peserta",
    columns: MATERIAL_COLUMNS,
    rowKey: "id_user",
  },
  tryouts: {
    label: "Tunggakan tryout peserta",
    columns: TRYOUT_COLUMNS,
    rowKey: "id_user",
  },
};

// view: kunci VIEWS. Pasang key baru saat kelas, view, filter, atau pencarian berubah, supaya kembali ke halaman 1.
// searchHint: saran bila pencarian tidak menemukan apa pun.
// onSelect: nama bisa diklik; kosong = hanya teks.
// rows sudah terurut menurut sort; disimpan di induk karena PDF memakai urutan yang sama.
export default function ParticipantList({
  rows,
  view,
  searchHint,
  isSearching,
  sort,
  onSort,
  onSelect,
}) {
  const [page, setPage] = useState(1);
  const { label, columns, rowKey, empty = PARTICIPANT_EMPTY } = VIEWS[view];

  if (rows.length === 0) {
    return isSearching ? (
      <EmptyState
        title="Tidak ada yang cocok"
        description={searchHint}
      />
    ) : (
      <EmptyState {...empty} />
    );
  }

  // Jumlah peserta bisa berkurang saat dimuat ulang
  const current = Math.min(page, Math.ceil(rows.length / PAGE_SIZE));

  function changeSort(key) {
    const isAscending = sort?.key === key && sort.direction === "asc";
    onSort({ key, direction: isAscending ? "desc" : "asc" });
    setPage(1);
  }

  return (
    <>
      <div className="overflow-x-auto px-4 pb-4 lg:px-2">
        <DataTable
          label={label}
          columns={columns.map((column) =>
            onSelect && column.key === "nama"
              ? { ...column, render: (row) => column.render(row, onSelect) }
              : column
          )}
          rows={rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)}
          rowKey={rowKey}
          sort={sort}
          onSort={changeSort}
        />
      </div>
      {rows.length > PAGE_SIZE && (
        <div className="border-t border-line px-5 py-3">
          <Pagination
            page={current}
            pageSize={PAGE_SIZE}
            total={rows.length}
            onChange={setPage}
          />
        </div>
      )}
    </>
  );
}
