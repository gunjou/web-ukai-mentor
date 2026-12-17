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
  render: (row) => (
    <span className="min-w-0">
      <b className="block break-words">{row.nama || "-"}</b>
      {row.email && (
        <span className="block break-all text-[13px] text-fg-muted">{row.email}</span>
      )}
    </span>
  ),
};

// Hadir dari sesi terlaksana per tipe pertemuan
const typeColumn = (key, header) => ({
  key,
  header,
  align: "right",
  render: ({ [key]: value }) =>
    value?.total_pertemuan ? `${value.hadir}/${value.terlaksana}` : "-",
});

// Rekap wali kelas, dari backend
const RECAP_COLUMNS = [
  name,
  {
    key: "persentase_hadir",
    header: "Kehadiran",
    align: "right",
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
  typeColumn("online", "Online"),
  typeColumn("offline", "Offline"),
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

const NAME_COLUMNS = [
  { ...name, render: (row) => <b className="min-w-0 break-words">{row.nama || "-"}</b> },
];
const EMAIL_COLUMNS = [
  ...NAME_COLUMNS,
  {
    key: "email",
    header: "Email",
    render: (row) => <span className="min-w-0 break-all">{row.email || "-"}</span>,
  },
];

// Pasang key baru saat kelas, bulan, atau pencarian berubah, supaya kembali ke halaman 1.
export default function ParticipantList({ rows, isRecap, hasEmail, isSearching }) {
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

  const plainColumns = hasEmail ? EMAIL_COLUMNS : NAME_COLUMNS;

  return (
    <>
      <div className="overflow-x-auto px-4 pb-4 lg:px-2">
        <DataTable
          label={isRecap ? "Rekap kehadiran peserta" : "Daftar peserta"}
          columns={isRecap ? RECAP_COLUMNS : plainColumns}
          rows={rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)}
          rowKey="id_peserta"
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
