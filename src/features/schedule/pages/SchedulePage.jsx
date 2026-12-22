import { useMemo, useState } from "react";
import { FilePdfIcon } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";

import { useToast } from "../../../shared/context/ToastContext";
import { getWeek } from "../../../shared/lib/week";
import Alert from "../../../shared/ui/Alert";
import Button from "../../../shared/ui/Button";
import FilterSelect from "../../../shared/ui/FilterSelect";
import PageHero from "../../../shared/ui/PageHero";
import Segmented from "../../../shared/ui/Segmented";
import Switch from "../../../shared/ui/Switch";
import { exportHomeroomSchedulePdf } from "../utils/schedulePdf";
import DaySessions from "../components/DaySessions";
import MonthCalendar from "../components/MonthCalendar";
import RescheduleModal from "../components/RescheduleModal";
import SessionDetail from "../components/SessionDetail";
import SwapFormModal from "../components/SwapFormModal";
import useSchedule from "../hooks/useSchedule";
import { filterSessions, getClassOptions, groupByDate } from "../utils/schedule";

const TYPES = [
  { value: "", label: "Semua" },
  { value: "ONLINE", label: "Online" },
  { value: "OFFLINE", label: "Offline" },
];
const NO_FILTERS = { classKey: "", type: "", ownOnly: false };

export default function SchedulePage() {
  const toast = useToast();
  const navigate = useNavigate();
  const today = getWeek(new Date()).find((day) => day.isToday).key;
  const [month, setMonth] = useState(today.slice(0, 7));
  // null = belum dipilih di bulan ini
  const [picked, setPicked] = useState(null);
  // Halaman terbuka melewati tengah malam: kembali ke bulan & tanggal hari ini yang baru
  const [shownToday, setShownToday] = useState(today);
  if (shownToday !== today) {
    setShownToday(today);
    setMonth(today.slice(0, 7));
    setPicked(null);
  }
  const [filters, setFilters] = useState(NO_FILTERS);
  const [detailId, setDetailId] = useState(null);
  const [rescheduling, setRescheduling] = useState(null);
  const [swapping, setSwapping] = useState(null);
  const {
    sessions,
    ownSessions,
    homeroomClasses,
    homeroomRows,
    counts,
    loaded,
    loading,
    error,
    reload,
    reloadCounts,
  } = useSchedule(month);

  const classOptions = useMemo(
    () =>
      getClassOptions(
        homeroomClasses ?? ownSessions.flatMap((session) => session.classes)
      ),
    [homeroomClasses, ownSessions]
  );
  const sessionsByDate = groupByDate(filterSessions(sessions, filters));
  const selected =
    picked ??
    (today.startsWith(month)
      ? today
      : Object.keys(sessionsByDate)[0] ?? `${month}-01`);
  const detail = sessions.find((session) => session.id_jadwal === detailId);
  const filtered = Boolean(filters.classKey || filters.type || filters.ownOnly);
  const changeFilter = (changes) => setFilters({ ...filters, ...changes });

  function selectDate(date) {
    setMonth(date.slice(0, 7));
    setPicked(date);
  }

  function changeMonth(next) {
    setMonth(next);
    setPicked(null);
  }

  function openReschedule(session) {
    setDetailId(null);
    setRescheduling(session);
  }

  async function finishReschedule(date, total) {
    setRescheduling(null);
    toast.success(
      total > 1 ? `${total} kelas dijadwalkan ulang.` : "Jadwal berhasil diubah."
    );
    await reload();
    selectDate(date);
  }

  function openSwap(session) {
    setDetailId(null);
    setSwapping(session);
  }

  function finishSwap() {
    toast.success("Permintaan terkirim.");
    navigate("/schedule-swaps", { state: { sent: true } });
  }

  function exportPdf() {
    const rows = homeroomRows.filter(
      (row) =>
        (!filters.classKey || String(row.id_paketkelas) === filters.classKey) &&
        (!filters.type || row.type_pertemuan === filters.type)
    );
    if (rows.length === 0) {
      toast.error("Tidak ada jadwal kelas perwalian untuk dibuat PDF.");
      return;
    }
    exportHomeroomSchedulePdf({
      schedules: rows,
      bulan: month,
      className: classOptions.find((item) => item.value === filters.classKey)?.label,
      meetingType: filters.type,
    });
  }

  return (
    <div className="space-y-4">
      <PageHero
        title="Jadwal"
        action={
          homeroomClasses && (
            <Button icon={FilePdfIcon} onClick={exportPdf} disabled={loading}>
              PDF Kelas Perwalian
            </Button>
          )
        }
      />
      {error && (
        <Alert
          action={
            <Button variant="secondary" size="sm" onClick={reload}>
              Coba Lagi
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6">
        <div className="overflow-hidden rounded-2xl border border-line bg-card">
          <MonthCalendar
            month={month}
            today={today}
            selected={selected}
            sessionsByDate={sessionsByDate}
            onMonthChange={changeMonth}
            onSelect={selectDate}
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <FilterSelect
                label="Kelas"
                allLabel={homeroomClasses ? "Semua kelas perwalian" : "Semua kelas"}
                options={classOptions}
                value={filters.classKey}
                onChange={(classKey) => changeFilter({ classKey })}
              />
              <Segmented
                label="Tipe pertemuan"
                options={TYPES}
                value={filters.type}
                onChange={(type) => changeFilter({ type })}
              />
              {homeroomClasses && (
                <Switch
                  label="Jadwal mengajar saya"
                  checked={filters.ownOnly}
                  onChange={(event) => changeFilter({ ownOnly: event.target.checked })}
                />
              )}
              {filtered && (
                <Button variant="ghost" size="sm" onClick={() => setFilters(NO_FILTERS)}>
                  Reset filter
                </Button>
              )}
            </div>
          </MonthCalendar>
        </div>

        {/* Gagal memuat bukan berarti tidak ada jadwal */}
        {(loaded || !error) && (
          <DaySessions
            date={selected}
            sessions={sessionsByDate[selected] ?? []}
            counts={counts}
            loading={loading && !error}
            filtered={filtered}
            showMentor={Boolean(homeroomClasses)}
            onOpen={setDetailId}
          />
        )}
      </div>

      {detail && (
        <SessionDetail
          session={detail}
          onClose={() => setDetailId(null)}
          onReschedule={openReschedule}
          onSwap={openSwap}
          onMaterialsChanged={reloadCounts}
        />
      )}
      {swapping && (
        <SwapFormModal
          sessions={ownSessions}
          initialSessionId={swapping.id_jadwal}
          onClose={() => setSwapping(null)}
          onSent={finishSwap}
        />
      )}
      {rescheduling && (
        <RescheduleModal
          session={rescheduling}
          onClose={() => setRescheduling(null)}
          onChanged={reload}
          onSaved={finishReschedule}
        />
      )}
    </div>
  );
}
