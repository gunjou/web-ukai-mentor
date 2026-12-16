import { useState } from "react";

import Button from "../../../shared/ui/Button";
import FilterSelect from "../../../shared/ui/FilterSelect";
import Pagination from "../../../shared/ui/Pagination";
import SearchInput from "../../../shared/ui/SearchInput";
import Segmented from "../../../shared/ui/Segmented";
import Tabs from "../../../shared/ui/Tabs";
import { Sheet, Specimen } from "./Specimen";

const CLASSES = [
  { value: "1", label: "Kelas Reguler A" },
  { value: "2", label: "Kelas Reguler B" },
  { value: "b1", label: "Intensif (Booster)" },
];

const TABS = [
  { value: "in", label: "Permintaan masuk" },
  { value: "out", label: "Pengajuan saya" },
];

export default function FilterSection() {
  const [query, setQuery] = useState("");
  const [classId, setClassId] = useState("1");
  const [type, setType] = useState("all");
  const [tab, setTab] = useState("in");
  const [page, setPage] = useState(1);

  function reset() {
    setQuery("");
    setClassId("");
  }

  return (
    <Sheet>
      <Specimen
        name="Toolbar"
        rule="Cari dulu, lalu filter. Filter aktif berlatar kuning lembut."
      >
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            label="Cari peserta"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <FilterSelect
            label="Kelas"
            allLabel="Semua kelas"
            options={CLASSES}
            value={classId}
            onChange={setClassId}
          />
          {(query || classId) && (
            <Button variant="ghost" onClick={reset}>
              Reset filter
            </Button>
          )}
        </div>
      </Specimen>

      <Specimen name="Kontrol segmen" rule="Untuk 2 sampai 4 pilihan tetap.">
        <Segmented
          label="Tipe jadwal"
          value={type}
          onChange={setType}
          options={[
            { value: "all", label: "Semua" },
            { value: "online", label: "Online" },
            { value: "offline", label: "Offline" },
          ]}
        />
      </Specimen>

      <Specimen
        name="Tab"
        rule="Hanya untuk berpindah isi yang berbeda. Bisa digeser dengan tombol panah."
      >
        <Tabs label="Tukar jadwal" tabs={TABS} value={tab} onChange={setTab}>
          <p className="text-sm text-fg-muted">
            {tab === "in"
              ? "Permintaan dari mentor lain yang menunggu jawaban Anda."
              : "Pengajuan yang Anda kirim beserta statusnya."}
          </p>
        </Tabs>
      </Specimen>

      <Specimen name="Halaman" rule="Di bawah daftar, menampilkan posisi data.">
        <Pagination page={page} pageSize={10} total={34} onChange={setPage} />
      </Specimen>
    </Sheet>
  );
}
