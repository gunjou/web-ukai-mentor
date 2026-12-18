import { useState } from "react";
import { ArrowLeftIcon, FilePdfIcon } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";

import { useToast } from "../../../shared/context/ToastContext";
import { downloadClassAttendanceRecapPdf } from "../../../shared/services/attendanceService";
import { formatDate } from "../../../shared/lib/week";
import Alert from "../../../shared/ui/Alert";
import Button from "../../../shared/ui/Button";
import FilterSelect from "../../../shared/ui/FilterSelect";
import PageHero from "../../../shared/ui/PageHero";
import SearchInput from "../../../shared/ui/SearchInput";
import Skeleton from "../../../shared/ui/Skeleton";
import Tabs from "../../../shared/ui/Tabs";
import useParticipantList from "../hooks/useParticipantList";
import { getRecapFilename, searchParticipants } from "../utils/classes";
import ParticipantList from "./ParticipantList";

// Khusus wali kelas; backend menolak mentor lain (403)
const TABS = [
  { value: "attendance", label: "Kehadiran" },
  { value: "materials", label: "Progress Materi" },
  { value: "tryouts", label: "Tunggakan Tryout" },
];

function Summary({ view, summary, rows }) {
  if (view === "attendance") {
    if (!rows.some((row) => row.terlaksana > 0)) return " · belum ada sesi terlaksana";
    return (
      <>
        {" · kehadiran "}
        <b className="text-fg">{summary.persentase_hadir_kelas}%</b>
        {" dari sesi terlaksana, "}
        {summary.persentase_keseluruhan_kelas}% dari semua jadwal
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
  const navigate = useNavigate();
  const [view, setView] = useState("attendance");
  const [month, setMonth] = useState("");
  const [search, setSearch] = useState("");
  const [exporting, setExporting] = useState(false);
  const { rows, summary, months, ready, error, reload } = useParticipantList(
    classItem,
    view,
    month
  );

  const hasEmail = view === "attendance";

  async function exportPdf() {
    setExporting(true);
    try {
      await downloadClassAttendanceRecapPdf(
        classItem.id,
        month,
        getRecapFilename(classItem.name, month)
      );
    } catch (err) {
      toast.error(`PDF gagal diunduh. ${err.message}`);
    }
    setExporting(false);
  }

  const content = (
    <>
      <div className="flex flex-wrap items-center gap-2 px-5 pb-4">
        <SearchInput
          label={hasEmail ? "Cari nama atau email" : "Cari nama"}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {months.length > 0 && (
          <FilterSelect
            label="Bulan"
            allLabel="Semua bulan"
            options={months.map((value) => ({
              value,
              label: formatDate(new Date(`${value}-01`), {
                month: "long",
                year: "numeric",
              }),
            }))}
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
          key={`${view}|${month}|${search}`}
          rows={searchParticipants(rows, search)}
          view={summary ? view : "list"}
          hasEmail={hasEmail}
          isSearching={search.trim() !== ""}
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
      <PageHero
        title="Kelas"
        action={
          classItem.isHomeroom && view === "attendance" && (
            <Button
              icon={FilePdfIcon}
              onClick={exportPdf}
              loading={exporting}
              disabled={rows.length === 0}
            >
              Unduh Rekap PDF
            </Button>
          )
        }
      />
      <section
        aria-labelledby="class-name"
        className="overflow-hidden rounded-2xl border border-line bg-card"
      >
        <div className="px-5 pt-4">
          <Button
            variant="ghost"
            size="sm"
            icon={ArrowLeftIcon}
            className="-ml-3"
            onClick={() => navigate("/classes")}
          >
            Semua Kelas
          </Button>
          <h2 id="class-name" className="mt-1 break-words text-base font-bold">
            {classItem.name}
          </h2>
          {/* Tinggi tetap supaya tab tidak bergeser saat memuat */}
          <p className="mt-1 min-h-5 text-sm tabular-nums text-fg-muted">
            {ready && `${rows.length} peserta`}
            {summary && rows.length > 0 && (
              <Summary view={view} summary={summary} rows={rows} />
            )}
          </p>
        </div>

        {classItem.isHomeroom ? (
          <Tabs
            label="Data kelas"
            tabs={TABS}
            value={view}
            onChange={setView}
            listClassName="mt-2 px-5"
          >
            {content}
          </Tabs>
        ) : (
          <div className="pt-4">{content}</div>
        )}
      </section>
    </>
  );
}
