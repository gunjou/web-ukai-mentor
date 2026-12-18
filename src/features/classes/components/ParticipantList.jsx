import { useState } from "react";

import Badge from "../../../shared/ui/Badge";
import DataTable from "../../../shared/ui/DataTable";
import EmptyState from "../../../shared/ui/EmptyState";
import Pagination from "../../../shared/ui/Pagination";
import { getRateTone } from "../utils/classes";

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
  {
    key: "belum_dicatat",
    header: "Belum dicatat",
    align: "right",
    render: (row) =>
      row.belum_dicatat ? (
        <b className="text-warning-text">{row.belum_dicatat}</b>
      ) : (
        row.belum_dicatat
      ),
  },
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

const MATERIAL_COLUMNS = [
  name,
  percent,
  { key: "materi_dibuka", header: "Dibuka", align: "right" },
  { key: "materi_belum_dibuka", header: "Belum dibuka", align: "right" },
  { key: "total_materi", header: "Total materi", align: "right" },
];

const TRYOUT_COLUMNS = [
  name,
  percent,
  { key: "soal_dikerjakan", header: "Dikerjakan", align: "right" },
  { key: "tunggakan", header: "Tunggakan", align: "right" },
  { key: "total_soal", header: "Total soal", align: "right" },
];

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
// onSelect: nama bisa diklik; kosong = hanya teks.
// rows sudah terurut menurut sort; disimpan di induk karena PDF memakai urutan yang sama.
export default function ParticipantList({
  rows,
  view,
  hasEmail,
  isSearching,
  sort,
  onSort,
  onSelect,
}) {
  const [page, setPage] = useState(1);

  if (rows.length === 0) {
    return isSearching ? (
      <EmptyState
        title="Tidak ada yang cocok"
        description={hasEmail ? "Coba nama atau email lain." : "Coba nama lain."}
      />
    ) : (
      <EmptyState
        title="Belum ada peserta"
        description="Peserta aktif akan tampil di sini."
      />
    );
  }

  // Jumlah peserta bisa berkurang saat dimuat ulang
  const current = Math.min(page, Math.ceil(rows.length / PAGE_SIZE));

  const { label, columns, rowKey } = VIEWS[view];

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
