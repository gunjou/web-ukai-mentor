import { useState } from "react";
import { ArrowLeftIcon, FilePdfIcon } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";

import { useToast } from "../../../context/ToastContext";
import { downloadRekapAbsensiKelasPdf } from "../../../services/attendanceService";
import { formatDate } from "../../../shared/lib/week";
import Alert from "../../../shared/ui/Alert";
import Button from "../../../shared/ui/Button";
import FilterSelect from "../../../shared/ui/FilterSelect";
import PageHero from "../../../shared/ui/PageHero";
import SearchInput from "../../../shared/ui/SearchInput";
import Skeleton from "../../../shared/ui/Skeleton";
import useParticipantList from "../hooks/useParticipantList";
import { getRecapFilename, searchParticipants } from "../utils/classes";
import ParticipantList from "./ParticipantList";

export default function ClassDetail({ classItem }) {
  const toast = useToast();
  const navigate = useNavigate();
  const [month, setMonth] = useState("");
  const [search, setSearch] = useState("");
  const [exporting, setExporting] = useState(false);
  const { rows, summary, months, ready, error, reload } = useParticipantList(
    classItem,
    month
  );

  // API tidak mengirim email anggota kelompok
  const hasEmail = classItem.type !== "group";

  async function exportPdf() {
    setExporting(true);
    try {
      await downloadRekapAbsensiKelasPdf(
        classItem.id,
        month,
        getRecapFilename(classItem.name, month)
      );
    } catch (err) {
      toast.error(`PDF gagal diunduh. ${err.message}`);
    }
    setExporting(false);
  }

  return (
    <>
      <PageHero
        title="Kelas"
        action={
          classItem.isHomeroom && (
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
          {ready && (
            <p className="mt-1 text-sm tabular-nums text-fg-muted">
              {rows.length} peserta
              {summary && rows.length > 0 && (
                <>
                  {" · kehadiran "}
                  <b className="text-fg">{summary.persentase_hadir_kelas}%</b>
                  {" dari sesi terlaksana, "}
                  {summary.persentase_keseluruhan_kelas}% dari semua jadwal
                </>
              )}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 px-5 py-4">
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
            key={`${month}|${search}`}
            rows={searchParticipants(rows, search)}
            isRecap={summary !== null}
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
      </section>
    </>
  );
}
