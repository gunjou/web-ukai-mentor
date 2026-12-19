import { useState } from "react";
import { EyeIcon } from "@phosphor-icons/react";

import Avatar from "../../../shared/ui/Avatar";
import Badge from "../../../shared/ui/Badge";
import ClassChips from "../../../shared/ui/ClassChips";
import DataTable from "../../../shared/ui/DataTable";
import IconButton from "../../../shared/ui/IconButton";
import Segmented from "../../../shared/ui/Segmented";
import { Sheet, Specimen } from "./Specimen";

const STATUSES = [
  { value: "hadir", label: "Hadir", tone: "success" },
  { value: "izin", label: "Izin", tone: "warning" },
  { value: "sakit", label: "Sakit", tone: "info" },
  { value: "alpha", label: "Alpha", tone: "danger" },
];

const CLASSES = ["A1", "A2", "A3", "B1", "B2", "B3", "C1", "C2"].map(
  (name) => `Kelas ${name}`
);

const ROWS = [
  { id: 1, name: "Peserta 1", className: "Kelas Reguler A", present: 12, status: "hadir" },
  { id: 2, name: "Peserta 2", className: "Kelas Reguler A", present: 9, status: "sakit" },
  { id: 3, name: "Peserta 3", className: "Intensif (Booster)", present: null, status: "alpha" },
];

const COLUMNS = [
  { key: "name", header: "Nama", render: (row) => <b>{row.name}</b> },
  { key: "className", header: "Kelas" },
  { key: "present", header: "Hadir", align: "right" },
  {
    key: "status",
    header: "Status",
    render: (row) => {
      const status = STATUSES.find((item) => item.value === row.status);
      return <Badge tone={status.tone}>{status.label}</Badge>;
    },
  },
  {
    key: "action",
    header: "Aksi",
    align: "right",
    render: (row) => <IconButton icon={EyeIcon} label={`Lihat ${row.name}`} />,
  },
];

export default function DataSection() {
  const [attendance, setAttendance] = useState({ 1: "hadir" });

  return (
    <Sheet>
      <Specimen name="Avatar akun" rule="Inisial nama. Hanya untuk akun yang sedang masuk.">
        <Avatar name="Mentor Contoh" />
      </Specimen>

      <Specimen
        name="Badge"
        rule="Warna selalu disertai kata, jadi tetap terbaca tanpa melihat warnanya."
      >
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((status) => (
            <Badge key={status.value} tone={status.tone}>
              {status.label}
            </Badge>
          ))}
          <Badge>Belum absen</Badge>
          <Badge tone="info">ONLINE</Badge>
          <Badge tone="brand">OFFLINE</Badge>
        </div>
      </Specimen>

      <Specimen
        name="Daftar kelas"
        rule="Lebih dari 6 kelas diringkas, atau 2 di tempat sempit. Sisanya dibuka lewat tombol."
      >
        <ClassChips classes={CLASSES} className="" />
        <ClassChips classes={CLASSES} max={2} />
      </Specimen>

      <Specimen
        name="Isi kehadiran"
        rule="Satu ketukan per peserta, tanpa membuka menu pilihan."
      >
        <ul className="divide-y divide-line border-y border-line">
          {ROWS.map((row) => (
            <li
              key={row.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <span className="text-sm font-bold">{row.name}</span>
              <Segmented
                className="w-full sm:w-80"
                label={`Kehadiran ${row.name}`}
                options={STATUSES}
                value={attendance[row.id]}
                onChange={(status) =>
                  setAttendance((current) => ({ ...current, [row.id]: status }))
                }
              />
            </li>
          ))}
        </ul>
      </Specimen>

      <Specimen
        name="Tabel"
        rule="Di bawah 1024px tiap baris berubah menjadi kartu. Data kosong ditulis -."
      >
        <DataTable
          label="Contoh peserta"
          columns={COLUMNS}
          rows={ROWS}
          rowKey="id"
        />
      </Specimen>
    </Sheet>
  );
}
