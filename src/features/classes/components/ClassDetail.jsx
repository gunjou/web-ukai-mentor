import { useState } from "react";
import { ArrowLeftIcon, FilePdfIcon } from "@phosphor-icons/react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { useAuth } from "../../../shared/context/AuthContext";
import { useToast } from "../../../shared/context/ToastContext";
import { formatDate } from "../../../shared/lib/week";
import Alert from "../../../shared/ui/Alert";
import Button from "../../../shared/ui/Button";
import FilterSelect from "../../../shared/ui/FilterSelect";
import PageHero from "../../../shared/ui/PageHero";
import SearchInput from "../../../shared/ui/SearchInput";
import Segmented from "../../../shared/ui/Segmented";
import Skeleton from "../../../shared/ui/Skeleton";
import Tabs from "../../../shared/ui/Tabs";
import useParticipantList from "../hooks/useParticipantList";
import {
  HOMEROOM_TABS,
  filterRecap,
  searchParticipants,
  sortParticipants,
  summarizeAttendance,
} from "../utils/classes";
import { exportRecapPdf } from "../utils/recapPdf";
import ParticipantDetail from "./ParticipantDetail";
import ParticipantList from "./ParticipantList";

const TABS = HOMEROOM_TABS.map(({ value, label, short }) => ({
  value,
  label: (
    <>
      <span className="sm:hidden">{short}</span>
      <span className="hidden sm:inline">{label}</span>
    </>
  ),
}));

const TYPES = [
  { value: "", label: "Semua" },
  { value: "online", label: "Online" },
  { value: "offline", label: "Offline" },
];

function formatMonth(month) {
  return formatDate(new Date(`${month}-01`), { month: "long", year: "numeric" });
}

function Summary({ view, summary, rows }) {
  if (view === "attendance") {
    if (!rows.some((row) => row.terlaksana > 0)) return " · belum ada sesi terlaksana";
    const { rate, overall } = summarizeAttendance(rows);
    return (
      <>
        {" · kehadiran "}
        <b className="text-fg">{rate}%</b>
        {" dari sesi terlaksana, "}
        {overall}% dari semua jadwal
      </>
    );
  }

  const isMaterials = view === "materials";
  const missing = isMaterials ? summary.unopened : summary.total_tunggakan;
  return (
    <>
      {" · rata-rata progress "}
      <b className="text-fg">{isMaterials ? summary.average : summary.rata_progress}%</b>
      {`, ${Number(missing).toLocaleString("id-ID")} `}
      {isMaterials ? "materi belum dibuka" : "soal belum dikerjakan"}
    </>
  );
}

export default function ClassDetail({ classItem }) {
  const toast = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  // Tab ada di alamat (?tab=) supaya bisa ditautkan dan tidak hilang saat dimuat ulang
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab");
  const view =
    classItem.isHomeroom && HOMEROOM_TABS.some((item) => item.value === tab)
      ? tab
      : "attendance";
  const [month, setMonth] = useState("");
  const [type, setType] = useState("");
  const [group, setGroup] = useState("");
  const [sort, setSort] = useState(null);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const { rows, summary, hasRecap, months, groups, ready, error, reload } =
    useParticipantList(classItem, view, month);

  // Kelompok terpilih bisa hilang setelah data dimuat ulang
  const activeGroup = groups.some((item) => item.value === group) ? group : "";
  const sorted = sortParticipants(rows, sort, type);
  const shown = hasRecap ? filterRecap(sorted, { type, group: activeGroup }) : sorted;
  const listView = classItem.type === "group" ? "groupAttendance" : view;

  const hasEmail = view === "attendance";

  // Urutannya sama dengan tabel, tetapi selalu seluruh kelas/kelompok: pencarian dan filter selain bulan tidak ikut
  function exportPdf() {
    try {
      exportRecapPdf({
        view: listView,
        name: classItem.name,
        // Batch kelompok hanya ada di rekapnya
        batch: classItem.batch || summary.nama_batch,
        homeroomTeacher: user?.nama,
        period: month && formatMonth(month),
        rows: sorted,
        summary: view === "attendance" ? summarizeAttendance(rows) : summary,
      });
    } catch (err) {
      toast.error(`PDF gagal dibuat. ${err.message}`);
    }
  }

  const content = (
    <>
      <div className="flex flex-wrap items-center gap-2 px-5 pb-4">
        <SearchInput
          label={hasEmail ? "Cari nama atau email" : "Cari nama"}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {classItem.isHomeroom && hasRecap && (
          <Segmented
            label="Tipe pertemuan"
            options={TYPES}
            value={type}
            onChange={setType}
          />
        )}
        {classItem.isHomeroom && groups.length > 1 && (
          <FilterSelect
            label="Kelompok"
            allLabel="Semua kelompok"
            options={groups}
            value={activeGroup}
            onChange={setGroup}
          />
        )}
        {months.length > 0 && (
          <FilterSelect
            label="Bulan"
            allLabel="Semua bulan"
            options={months.map((value) => ({ value, label: formatMonth(value) }))}
            value={month}
            onChange={setMonth}
          />
        )}
      </div>

      {error && (
        <div className="px-5 pb-5">
          <Alert
            action={
              <Button variant="secondary" size="sm" onClick={reload}>
                Coba Lagi
              </Button>
            }
          >
            {error}
          </Alert>
        </div>
      )}
      {ready && (
        <ParticipantList
          key={`${view}|${month}|${type}|${activeGroup}|${search}`}
          rows={searchParticipants(shown, search)}
          view={summary ? listView : "list"}
          hasEmail={hasEmail}
          isSearching={search.trim() !== ""}
          sort={sort}
          onSort={setSort}
          onSelect={summary ? setSelected : undefined}
        />
      )}
      {!ready && !error && (
        <div role="status" aria-label="Memuat peserta" className="space-y-4 px-5 pb-6">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-9 w-full" />
          ))}
        </div>
      )}
    </>
  );

  return (
    <>
      <PageHero title="Kelas" />
      <section
        aria-labelledby="class-name"
        className="overflow-hidden rounded-2xl border border-line bg-card"
      >
        <div className="px-5 pt-4">
          <div className="flex items-center justify-between gap-2">
            <Button
              variant="ghost"
              size="sm"
              icon={ArrowLeftIcon}
              className="-ml-3"
              onClick={() => navigate("/classes")}
            >
              Semua Kelas
            </Button>
            {(classItem.isHomeroom || classItem.type === "group") && (
              <Button
                icon={FilePdfIcon}
                onClick={exportPdf}
                disabled={rows.length === 0}
              >
                Unduh Rekap PDF
              </Button>
            )}
          </div>
          <h2 id="class-name" className="mt-1 break-words text-base font-bold">
            {classItem.name}
          </h2>
          {/* Tinggi tetap supaya tab tidak bergeser saat memuat */}
          <p className="mt-1 min-h-5 text-sm tabular-nums text-fg-muted">
            {ready && `${shown.length} peserta`}
            {summary && shown.length > 0 && (
              <Summary view={view} summary={summary} rows={shown} />
            )}
          </p>
        </div>

        {classItem.isHomeroom ? (
          <Tabs
            label="Data kelas"
            tabs={TABS}
            value={view}
            onChange={(value) => setParams({ tab: value }, { replace: true })}
            listClassName="mt-2 px-5"
          >
            {content}
          </Tabs>
        ) : (
          <div className="pt-4">{content}</div>
        )}
      </section>
      <ParticipantDetail
        classItem={classItem}
        row={selected}
        view={view}
        month={month}
        monthLabel={month && formatMonth(month)}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
