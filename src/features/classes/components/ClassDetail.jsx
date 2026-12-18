import { useState } from "react";
import { ArrowLeftIcon, FilePdfIcon } from "@phosphor-icons/react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { useAuth } from "../../../shared/context/AuthContext";
import { useToast } from "../../../shared/context/ToastContext";
import { formatDate } from "../../../shared/lib/week";
import Alert from "../../../shared/ui/Alert";
import Button from "../../../shared/ui/Button";
import EmptyState from "../../../shared/ui/EmptyState";
import FilterSelect from "../../../shared/ui/FilterSelect";
import PageHero from "../../../shared/ui/PageHero";
import SearchInput from "../../../shared/ui/SearchInput";
import Segmented from "../../../shared/ui/Segmented";
import Switch from "../../../shared/ui/Switch";
import Skeleton from "../../../shared/ui/Skeleton";
import Tabs from "../../../shared/ui/Tabs";
import useParticipantList from "../hooks/useParticipantList";
import {
  filterRecap,
  filterSessions,
  getDetailTabs,
  hasNoContent,
  searchParticipants,
  sortParticipants,
  summarizeAttendance,
} from "../utils/classes";
import { exportRecapPdf } from "../utils/recapPdf";
import ParticipantDetail from "./ParticipantDetail";
import ParticipantList from "./ParticipantList";

const toTab = ({ value, label, short }) => ({
  value,
  label: (
    <>
      <span className="sm:hidden">{short}</span>
      <span className="hidden sm:inline">{label}</span>
    </>
  ),
});

const SEARCH = {
  attendance: { label: "Cari nama atau email", hint: "Coba nama atau email lain." },
  sessions: {
    label: "Cari topik atau mentor",
    hint: "Coba kata lain atau ubah filternya.",
  },
};
const NAME_SEARCH = { label: "Cari nama", hint: "Coba nama lain." };

const NO_CONTENT = {
  materials: {
    title: "Belum ada materi",
    description: "Progress tampil setelah materi dibuka untuk kelas ini.",
  },
  tryouts: {
    title: "Belum ada tryout",
    description: "Tunggakan tampil setelah tryout dimulai.",
  },
};

const TYPES = [
  { value: "", label: "Semua" },
  { value: "online", label: "Online" },
  { value: "offline", label: "Offline" },
];

function formatMonth(month) {
  return formatDate(new Date(`${month}-01`), { month: "long", year: "numeric" });
}

function Summary({ view, summary, rows }) {
  if (view === "sessions") {
    const missing = rows.filter((row) => row.belum_dicatat > 0).length;
    return missing > 0 ? (
      <>
        {" · "}
        <b className="text-warning-text">{missing}</b> belum dicatat lengkap
      </>
    ) : (
      " · semuanya sudah dicatat"
    );
  }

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
  const tabs = getDetailTabs(classItem);
  const view = tabs.some((item) => item.value === tab) ? tab : "attendance";
  const isSessions = view === "sessions";
  const [month, setMonth] = useState("");
  const [type, setType] = useState("");
  const [group, setGroup] = useState("");
  const [sort, setSort] = useState(null);
  const [onlyMissing, setOnlyMissing] = useState(false);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const { rows, summary, hasRecap, months, groups, ready, error, reload } =
    useParticipantList(classItem, view, month);

  const noContent = hasNoContent(rows, view);
  // Kelompok terpilih bisa hilang setelah data dimuat ulang
  const activeGroup = groups.some((item) => item.value === group) ? group : "";
  const sorted = sortParticipants(rows, sort, type);
  const shown = hasRecap ? filterRecap(sorted, { type, group: activeGroup }) : sorted;
  const listView =
    classItem.type === "group" && view === "attendance" ? "groupAttendance" : view;
  const listed = isSessions
    ? filterSessions(shown, { search, onlyMissing })
    : searchParticipants(shown, search);
  const { label: searchLabel, hint: searchHint } = SEARCH[view] ?? NAME_SEARCH;

  function changeTab(value) {
    // Kata kunci peserta tidak berarti untuk sesi, dan sebaliknya
    if (isSessions || value === "sessions") setSearch("");
    setParams({ tab: value }, { replace: true });
  }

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
          label={searchLabel}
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
        {isSessions && (
          <Switch
            label="Hanya yang belum dicatat"
            checked={onlyMissing}
            onChange={(event) => setOnlyMissing(event.target.checked)}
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
      {noContent && <EmptyState {...NO_CONTENT[view]} />}
      {ready && !noContent && (
        <ParticipantList
          key={`${view}|${month}|${type}|${activeGroup}|${onlyMissing}|${search}`}
          rows={listed}
          view={summary ? listView : "list"}
          searchHint={searchHint}
          isSearching={search.trim() !== "" || (isSessions && onlyMissing && rows.length > 0)}
          sort={sort}
          onSort={setSort}
          onSelect={summary && !isSessions ? setSelected : undefined}
        />
      )}
      {!ready && !error && (
        <div role="status" aria-label={isSessions ? "Memuat sesi" : "Memuat peserta"} className="space-y-4 px-5 pb-6">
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
          <div className="flex min-h-10 items-center justify-between gap-2">
            <Button
              variant="ghost"
              size="sm"
              icon={ArrowLeftIcon}
              className="-ml-3"
              onClick={() => navigate("/classes")}
            >
              Semua Kelas
            </Button>
            {tabs.length > 0 && !isSessions && (
              <Button
                icon={FilePdfIcon}
                onClick={exportPdf}
                disabled={rows.length === 0 || noContent}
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
            {ready && `${shown.length} ${isSessions ? "sesi sudah dimulai" : "peserta"}`}
            {summary && shown.length > 0 && !noContent && (
              <Summary view={view} summary={summary} rows={shown} />
            )}
          </p>
        </div>

        {tabs.length > 0 ? (
          <Tabs
            label="Data kelas"
            tabs={tabs.map(toTab)}
            value={view}
            onChange={changeTab}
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
