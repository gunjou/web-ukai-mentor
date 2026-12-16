import {
  CalendarBlankIcon,
  CaretLeftIcon,
  CaretRightIcon,
  PaperclipIcon,
} from "@phosphor-icons/react";

import { useMemo, useState } from "react";

import ScheduleEvent from "./ScheduleEvent";
import ScheduleFilters from "./ScheduleFilters";
import ScheduleLegend from "./ScheduleLegend";

import Button from "../ui/Button";

import {
  getCalendarDays,
  getMonthLabel,
  isSameDate,
  toDateKey,
} from "../../utils/calendar";

import { cn } from "../../utils/cn";
import { isOwnMentorSchedule } from "../../utils/schedule";
import { getGroupLampiranCount } from "../../services/jadwalMateriService";
import { getBoosterName, getClassFilterKey } from "../../utils/target";

export default function ScheduleCalendar({
  schedules = [],
  allSchedules = [],

  classFilter = "all",
  meetingType = "all",

  onClassChange,
  onMeetingTypeChange,
  onResetFilters,

  onScheduleClick,
  onSummaryClick,
  currentMentorName,
  lampiranCounts = {},
  showOwnSchedulesFilter = false,
  showOwnSchedulesOnly = false,
  onShowOwnSchedulesOnlyChange,

  /*
   * Opsional (dipakai mode wali kelas):
   *
   * - month          : bulan aktif dikontrol parent
   * - onMonthChange  : dipanggil saat bulan berganti
   * - classOptions   : opsi kelas dari parent
   * - summaryByDate  : { "YYYY-MM-DD": { total_jadwal, total_kelas } }
   *                    jika diisi, sel kalender menampilkan ringkasan
   */
  month,
  onMonthChange,
  classOptions: classOptionsProp,
  summaryByDate = null,
}) {
  const [internalDate, setInternalDate] = useState(() => new Date());

  const currentDate = month ?? internalDate;

  const isSummaryMode = Boolean(summaryByDate);

  const [selectedDate, setSelectedDate] = useState(null);

  /*
   * ==========================================
   * CALENDAR DAYS
   * ==========================================
   */

  const calendarDays = useMemo(() => {
    return getCalendarDays(currentDate);
  }, [currentDate]);

  /*
   * ==========================================
   * TODAY
   * ==========================================
   */

  const today = useMemo(() => {
    const now = new Date();

    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  /*
   * ==========================================
   * MONTH LABEL
   * ==========================================
   */

  const monthLabel = useMemo(() => {
    return getMonthLabel(currentDate);
  }, [currentDate]);

  /*
   * ==========================================
   * CLASS OPTIONS
   * ==========================================
   */

  const classOptions = useMemo(() => {
    if (classOptionsProp) {
      return classOptionsProp;
    }

    const source = allSchedules.length > 0 ? allSchedules : schedules;

    const map = new Map();

    source.forEach((schedule) => {
      const id = getClassFilterKey(schedule);

      if (!id) {
        return;
      }

      if (!map.has(id)) {
        map.set(id, {
          value: id,
          label:
            schedule.nama_kelas ||
            schedule.nama_kelompok ||
            getBoosterName(schedule) ||
            `Kelas ${id}`,
        });
      }
    });

    return Array.from(map.values()).sort((a, b) =>
      a.label.localeCompare(b.label)
    );
  }, [classOptionsProp, allSchedules, schedules]);

  /*
   * ==========================================
   * SCHEDULE MAP
   * ==========================================
   */

  const scheduleMap = useMemo(() => {
    const map = {};

    schedules.forEach((schedule) => {
      /*
       * Gunakan tanggal efektif.
       *
       * Jika tidak tersedia, gunakan tanggal awal.
       */
      const date = schedule?.tanggal_efektif || schedule?.tanggal;

      if (!date) {
        return;
      }

      const key = toDateKey(date);

      if (!key) {
        return;
      }

      if (!map[key]) {
        map[key] = [];
      }

      map[key].push(schedule);
    });

    /*
     * Sort berdasarkan waktu efektif
     */

    Object.keys(map).forEach((key) => {
      map[key].sort((a, b) => {
        const timeA = a?.waktu_mulai_efektif || a?.waktu_mulai || "";

        const timeB = b?.waktu_mulai_efektif || b?.waktu_mulai || "";

        return timeA.localeCompare(timeB);
      });
    });

    return map;
  }, [schedules]);

  const allScheduleMap = useMemo(() => {
    const map = {};

    allSchedules.forEach((schedule) => {
      const date = schedule?.tanggal_efektif || schedule?.tanggal;
      const key = date ? toDateKey(date) : "";

      if (key) {
        if (!map[key]) {
          map[key] = [];
        }

        map[key].push(schedule);
      }
    });

    return map;
  }, [allSchedules]);

  /*
   * ==========================================
   * NAVIGATION
   * ==========================================
   */

  function changeMonth(nextDate) {
    if (!month) {
      setInternalDate(nextDate);
    }

    onMonthChange?.(nextDate);
  }

  function goPreviousMonth() {
    changeMonth(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
    );

    setSelectedDate(null);
  }

  function goNextMonth() {
    changeMonth(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    );

    setSelectedDate(null);
  }

  function goToday() {
    const now = new Date();

    changeMonth(new Date(now.getFullYear(), now.getMonth(), 1));

    setSelectedDate(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
  }

  /*
   * ==========================================
   * RESET FILTER
   * ==========================================
   *
   * Fallback lokal juga disediakan supaya
   * tombol reset tetap bekerja walaupun
   * parent tidak mengirim callback.
   */

  function handleResetFilters() {
    onClassChange?.("all");
    onMeetingTypeChange?.("all");

    onResetFilters?.();
  }

  /*
   * ==========================================
   * DATE CLICK
   * ==========================================
   */

  function handleDateClick(day) {
    setSelectedDate(day);
  }

  /*
   * ==========================================
   * WEEK DAYS
   * ==========================================
   */

  const weekDays = [
    {
      short: "Min",
      long: "Minggu",
    },
    {
      short: "Sen",
      long: "Senin",
    },
    {
      short: "Sel",
      long: "Selasa",
    },
    {
      short: "Rab",
      long: "Rabu",
    },
    {
      short: "Kam",
      long: "Kamis",
    },
    {
      short: "Jum",
      long: "Jumat",
    },
    {
      short: "Sab",
      long: "Sabtu",
    },
  ];

  return (
    <div className="w-full min-w-0">
      {/* =====================================
          CALENDAR HEADER
          ===================================== */}

      <div
        className="
          border-b
          border-border
          px-3
          py-2
          sm:px-4
        "
      >
        <div
          className="
            flex
            flex-col
            gap-2
            xl:flex-row
            xl:items-center
            xl:justify-between
          "
        >
          {/* ==================================
              MONTH NAVIGATION
              ================================== */}

          <div
            className="
              flex
              min-w-0
              items-center
              gap-1.5
            "
          >
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={goPreviousMonth}
              aria-label="Bulan sebelumnya"
              className="h-8 w-8"
            >
              <CaretLeftIcon size={16} />
            </Button>

            <div
              className="
                min-w-[150px]
                text-center
                sm:min-w-[180px]
              "
            >
              <h2
                className="
                  truncate
                  text-sm
                  font-semibold
                  capitalize
                  text-foreground
                  sm:text-base
                "
              >
                {monthLabel}
              </h2>
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={goNextMonth}
              aria-label="Bulan berikutnya"
              className="h-8 w-8"
            >
              <CaretRightIcon size={16} />
            </Button>

            {/* Desktop Today */}

            <Button
              type="button"
              variant="outline"
              onClick={goToday}
              className="
                hidden
                h-8
                px-2.5
                text-xs
                sm:inline-flex
              "
            >
              <CalendarBlankIcon size={14} />
              Hari ini
            </Button>
          </div>

          {/* ==================================
              MOBILE TODAY
              ================================== */}

          <Button
            type="button"
            variant="outline"
            onClick={goToday}
            className="
              h-8
              w-full
              text-xs
              sm:hidden
            "
          >
            <CalendarBlankIcon size={14} />
            Hari ini
          </Button>

          {/* ==================================
              FILTER
              ================================== */}

          <div className="min-w-0">
            <ScheduleFilters
              schedules={allSchedules}
              classFilter={classFilter}
              meetingType={meetingType}
              classOptions={classOptions}
              onClassChange={onClassChange}
              onMeetingTypeChange={onMeetingTypeChange}
              onResetFilters={handleResetFilters}
              trailingAction={
                showOwnSchedulesFilter && (
                  <button
                    type="button"
                    role="switch"
                    aria-label="Filter jadwal mengajar saya"
                    aria-checked={showOwnSchedulesOnly}
                    onClick={() =>
                      onShowOwnSchedulesOnlyChange?.(!showOwnSchedulesOnly)
                    }
                    className={cn(
                      "inline-flex min-h-10 shrink-0 items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left transition-colors sm:min-h-8 sm:justify-start",
                      "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2",
                      showOwnSchedulesOnly
                        ? "border-primary-300 bg-primary-50 dark:border-primary-700 dark:bg-card"
                        : "border-border bg-card hover:bg-background-tertiary",
                    )}
                  >
                    <span className="flex min-w-0 flex-col">
                      <span className="text-xs font-semibold text-foreground dark:text-primary-300">
                        Jadwal mengajar saya
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "relative h-5 w-9 shrink-0 rounded-full transition-colors",
                        showOwnSchedulesOnly
                          ? "bg-primary-500"
                          : "bg-gray-300 dark:bg-gray-600",
                      )}
                    >
                      <span
                        className={cn(
                          "absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
                          showOwnSchedulesOnly
                            ? "translate-x-4"
                            : "translate-x-0",
                        )}
                      />
                    </span>
                  </button>
                )
              }
            />
          </div>
        </div>
      </div>

      {/* =====================================
          CALENDAR
          ===================================== */}

      <div className="w-full min-w-0 overflow-x-auto">
        <div className="min-w-[680px]">
          {/* ==================================
              WEEK HEADER
              ================================== */}

          <div
            className="
              grid
              grid-cols-7
              border-b
              border-border
              bg-background-tertiary
            "
          >
            {weekDays.map((day, index) => (
              <div
                key={day.short}
                className={cn(
                  "border-r border-border last:border-r-0",
                  "px-1.5 py-2",
                  "text-center",
                  "sm:px-2 sm:py-2.5",

                  index === 0 && "text-danger",

                  index === 6 && "text-primary-600 dark:text-primary-400"
                )}
              >
                <span
                  className="
                    text-[10px]
                    font-semibold
                    uppercase
                    tracking-wide
                    sm:hidden
                  "
                >
                  {day.short}
                </span>

                <span
                  className="
                    hidden
                    text-[11px]
                    font-semibold
                    uppercase
                    tracking-wide
                    sm:inline
                  "
                >
                  {day.long}
                </span>
              </div>
            ))}
          </div>

          {/* ==================================
              DAYS
              ================================== */}

          <div
            className="
              grid
              grid-cols-7
              divide-x
              divide-border
              divide-y
              border-b
              border-border
            "
          >
            {calendarDays.map((day) => {
              const dateKey = toDateKey(day);

              const daySchedules = scheduleMap[dateKey] || [];

              const daySummary = isSummaryMode ? summaryByDate[dateKey] : null;
              const allDaySchedules = allScheduleMap[dateKey] || [];
              const hasOwnSchedule = allDaySchedules.some((group) =>
                (group.classes || []).some((schedule) =>
                  isOwnMentorSchedule(schedule, currentMentorName)
                )
              );

              const dayHasLampiran = allDaySchedules.some(
                (group) => getGroupLampiranCount(group, lampiranCounts) > 0
              );

              const isToday = isSameDate(day, today);

              const isSelected = selectedDate && isSameDate(day, selectedDate);

              const isCurrentMonth = day.getMonth() === currentDate.getMonth();

              return (
                <div
                  key={dateKey}
                  className={cn(
                    "relative",
                    "min-w-0",
                    "min-h-[120px]",
                    "bg-card",
                    "p-1",
                    "text-left",
                    "transition-colors",
                    "hover:bg-background-tertiary",
                    "sm:min-h-[145px]",
                    "sm:p-1.5",

                    "lg:min-h-[165px]",
                    "lg:p-2",

                    // ================================================================
                    // TANGGAL DI LUAR BULAN AKTIF
                    // ================================================================

                    !isCurrentMonth &&
                      "bg-gray-50 text-gray-400 dark:bg-gray-900/40 dark:text-gray-600",

                    // ================================================================
                    // TANGGAL TERPILIH
                    // ================================================================

                    isSelected &&
                      "ring-1 ring-inset ring-primary-500/40 dark:ring-primary-400/30"
                  )}
                >
                  {/* =================================
                      DATE NUMBER
                      ================================= */}

                  <div
                    className="
                      mb-1
                      flex
                      items-center
                      justify-between
                      gap-1
                    "
                  >
                    <button
                      type="button"
                      onClick={() => handleDateClick(day)}
                      aria-label={`Pilih tanggal ${day.getDate()} ${monthLabel}`}
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                        "text-[11px] font-medium",
                        "sm:h-7 sm:w-7 sm:text-xs",
                        "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",

                        // ================================================================
                        // TANGGAL DI LUAR BULAN AKTIF
                        // ================================================================

                        !isCurrentMonth && "text-gray-400 dark:text-gray-600",

                        // ================================================================
                        // TANGGAL BULAN AKTIF
                        // ================================================================

                        isCurrentMonth && !isToday && "text-foreground",

                        // ================================================================
                        // HARI INI
                        // ================================================================

                        isToday &&
                          "bg-primary-500 text-white font-bold shadow-sm",

                        // ================================================================
                        // TANGGAL TERPILIH
                        // ================================================================

                        isSelected &&
                          !isToday &&
                          "bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300"
                      )}
                    >
                      {day.getDate()}
                    </button>

                    {/* Schedule count */}

                    {daySchedules.length > 0 && (
                      <span
                        className="
                          rounded-full
                          bg-background-tertiary
                          px-1.5
                          py-0.5
                          text-[8px]
                          font-medium
                          text-foreground-muted
                          sm:text-[9px]
                        "
                      >
                        {daySchedules.length}
                      </span>
                    )}
                  </div>

                  {/* =================================
                      SUMMARY (WALI KELAS, TANPA FILTER)
                      ================================= */}

                  {daySummary && (
                    <button
                      type="button"
                      onClick={() => onSummaryClick?.(day, allDaySchedules)}
                      aria-label={`Lihat ${daySummary.total_jadwal} jadwal dan ${daySummary.total_kelas} kelas`}
                      className="
                        w-full
                        cursor-pointer
                        rounded-md
                        border
                        border-primary-200
                        bg-primary-50
                        px-1.5
                        py-1
                        text-[10px]
                        leading-tight
                        text-primary-700
                        dark:border-primary-800
                        dark:bg-primary-900/30
                        dark:text-primary-300
                        sm:text-[11px]
                        text-left
                        transition-colors
                        hover:border-primary-400
                        hover:bg-primary-100
                        focus:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-primary-500
                        dark:hover:bg-primary-900/50
                      "
                    >
                      <span className="block font-semibold">
                        {daySummary.total_jadwal} jadwal
                      </span>

                      <span className="block text-foreground-muted">
                        {daySummary.total_kelas} kelas
                      </span>
                      {hasOwnSchedule && !showOwnSchedulesOnly && (
                        <span className="mt-1 block font-semibold text-primary-700 dark:text-primary-300">
                          Anda mengajar
                        </span>
                      )}
                      {dayHasLampiran && (
                        <span className="mt-1 inline-flex items-center gap-0.5 font-semibold text-success">
                          <PaperclipIcon size={10} /> Ada materi
                        </span>
                      )}
                    </button>
                  )}

                  {/* =================================
                      EVENTS
                      ================================= */}

                  {!isSummaryMode && (
                    <div
                      className="
                        space-y-1
                        sm:space-y-1.5
                      "
                    >
                      {daySchedules.slice(0, 4).map((schedule) => (
                        <ScheduleEvent
                          key={schedule.id_jadwal}
                          schedule={schedule}
                          onClick={onScheduleClick}
                          currentMentorName={currentMentorName}
                          lampiranCount={getGroupLampiranCount(schedule, lampiranCounts)}
                        />
                      ))}
                    </div>
                  )}

                  {/* =================================
                      MORE
                      ================================= */}

                  {!isSummaryMode && daySchedules.length > 4 && (
                    <div
                      className="
                        mt-1
                        px-1
                        text-[9px]
                        font-medium
                        text-primary-600
                        dark:text-primary-400
                      "
                    >
                      + {daySchedules.length - 4} jadwal lainnya
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* =====================================
          LEGEND
          ===================================== */}

      <ScheduleLegend />

      {/* =====================================
          MOBILE SCROLL HINT
          ===================================== */}

      <div
        className="
          flex
          items-center
          justify-center
          gap-1.5
          border-t
          border-border
          px-4
          py-1.5
          text-[10px]
          text-foreground-muted
          sm:hidden
        "
      >
        <CaretLeftIcon size={12} />
        Geser kalender untuk melihat hari lainnya
        <CaretRightIcon size={12} />
      </div>
    </div>
  );
}
