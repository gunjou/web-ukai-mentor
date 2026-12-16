import {
  CalendarBlankIcon,
  CheckCircleIcon,
  ClockIcon,
  MapPinIcon,
  MonitorIcon,
} from "@phosphor-icons/react";

import Card from "../ui/Card";

import {
  formatTime,
  getScheduleStartTime,
  getScheduleEndTime,
} from "../../utils/schedule";
import { getBoosterName } from "../../utils/target";

function groupSchedules(schedules) {
  const groups = new Map();

  schedules.forEach((schedule) => {
    const key = [
      schedule.tanggal_efektif,
      schedule.waktu_mulai_efektif,
      schedule.waktu_selesai_efektif,
      schedule.type_pertemuan,
    ].join("|");

    if (!groups.has(key)) {
      groups.set(key, {
        groupKey: key,
        schedules: [],
      });
    }

    groups.get(key).schedules.push(schedule);
  });

  return Array.from(groups.values());
}

export default function MentorScheduleList({
  schedules,
  selectedSchedule,
  now,
  attendanceStatus,
  onScheduleChange,
}) {
  const groupedSchedules = groupSchedules(schedules);

  return (
    <Card className="overflow-hidden p-0">
      {/* HEADER */}
      <div
        className="
          border-b
          border-border
          px-4
          py-4
          sm:px-5
        "
      >
        <div className="flex items-center gap-3">
          <div
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-lg
              bg-primary-100
              text-primary-600
              dark:bg-primary-900/20
              dark:text-primary-400
            "
          >
            <CalendarBlankIcon size={18} />
          </div>

          <div className="min-w-0">
            <h2
              className="
                text-sm
                font-semibold
                text-foreground
              "
            >
              Jadwal Hari Ini
            </h2>

            <p
              className="
                mt-0.5
                text-xs
                text-foreground-muted
              "
            >
              Pilih jadwal untuk melakukan absensi
            </p>
          </div>
        </div>
      </div>

      {groupedSchedules.length === 0 ? (
        <EmptySchedule />
      ) : (
        <div className="divide-y divide-border">
          {groupedSchedules.map((group) => (
            <ScheduleGroupItem
              key={group.groupKey}
              schedules={group.schedules}
              selectedSchedule={selectedSchedule}
              now={now}
              attendanceStatus={attendanceStatus}
              onScheduleChange={onScheduleChange}
            />
          ))}
        </div>
      )}
    </Card>
  );
}

/*
 * ==========================================
 * SCHEDULE GROUP ITEM
 * ==========================================
 */
function ScheduleGroupItem({
  schedules,
  selectedSchedule,
  now,
  attendanceStatus,
  onScheduleChange,
}) {
  const firstSchedule = schedules[0];

  const selected = schedules.some(
    (schedule) => schedule.id_jadwal === selectedSchedule?.id_jadwal
  );

  const start = createDateTime(
    firstSchedule,
    getScheduleStartTime(firstSchedule)
  );

  const end = createDateTime(firstSchedule, getScheduleEndTime(firstSchedule));

  let timeStatus = "upcoming";

  if (start && end) {
    if (now >= start && now <= end) {
      timeStatus = "active";
    }

    if (now > end) {
      timeStatus = "finished";
    }
  }

  const isOnline =
    String(firstSchedule.type_pertemuan || "").toUpperCase() === "ONLINE";

  return (
    <div
      className={`
        border-l-2
        px-4
        py-4
        sm:px-5

        ${
          selected
            ? `
              border-l-primary-500
              bg-primary-50
              dark:bg-gray-900
            `
            : `
              border-l-transparent
            `
        }
      `}
    >
      {/* GROUP HEADER */}
      <div className="flex items-start gap-3">
        {/* TYPE ICON */}
        <div
          className={`
            mt-0.5
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-lg

            ${
              isOnline
                ? `
                  bg-info-light
                  text-info
                `
                : `
                  bg-success-light
                  text-success
                `
            }
          `}
        >
          {isOnline ? <MonitorIcon size={18} /> : <MapPinIcon size={18} />}
        </div>

        {/* GROUP CONTENT */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p
              className={`
                text-sm
                font-semibold
                ${
                  selected
                    ? "text-primary-700 dark:text-primary-300"
                    : "text-foreground"
                }
              `}
            >
              {formatTime(getScheduleStartTime(firstSchedule))} -{" "}
              {formatTime(getScheduleEndTime(firstSchedule))} WIB
            </p>

            {schedules.length > 1 && (
              <span
                className="
                  inline-flex
                  items-center
                  rounded-full
                  bg-primary-100
                  px-2
                  py-0.5
                  text-[10px]
                  font-medium
                  text-primary-700
                  dark:bg-primary-900/20
                  dark:text-primary-300
                "
              >
                {schedules.length} Jadwal
              </span>
            )}
          </div>

          {/* TYPE */}
          <div
            className="
              mt-1.5
              flex
              items-center
              gap-1.5
              text-[11px]
              font-medium
              text-foreground-muted
            "
          >
            {isOnline ? (
              <>
                <MonitorIcon size={12} />
                <span>Online</span>
              </>
            ) : (
              <>
                <MapPinIcon size={12} />
                <span>Offline</span>
              </>
            )}
          </div>

          {/* CLASS LIST */}
          <div className="mt-3 space-y-1.5">
            {schedules.map((schedule) => {
              const isSelected =
                selectedSchedule?.id_jadwal === schedule.id_jadwal;

              return (
                <button
                  key={schedule.id_jadwal}
                  type="button"
                  onClick={() => onScheduleChange(schedule)}
                  className={`
                    block
                    w-full
                    rounded-lg
                    px-2.5
                    py-2
                    text-left
                    transition-colors

                    ${
                      isSelected
                        ? `
                          bg-primary-100
                          text-primary-700
                          dark:bg-primary-900/20
                          dark:text-primary-300
                        `
                        : `
                          hover:bg-background-tertiary
                        `
                    }
                  `}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={`
                        min-w-0
                        truncate
                        text-xs
                        ${
                          isSelected
                            ? "font-semibold"
                            : "font-medium text-foreground"
                        }
                      `}
                    >
                      {schedule.nama_kelas || schedule.nama_kelompok || getBoosterName(schedule) || "-"}
                    </p>

                    {isSelected && (
                      <CheckCircleIcon
                        size={14}
                        className="shrink-0 text-primary-600 dark:text-primary-400"
                      />
                    )}
                  </div>

                  {schedule.topik && (
                    <p className="mt-0.5 truncate text-[10px] text-foreground-muted">
                      {schedule.topik}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          {/* MENTOR */}
          <p
            className="
              mt-2
              truncate
              text-[11px]
              text-foreground-muted
            "
          >
            {firstSchedule.nickname_mentor ||
              firstSchedule.nama_mentor ||
              "Tanpa mentor"}
          </p>
        </div>

        {/* TIME STATUS */}
        <TimeStatusBadge status={timeStatus} />
      </div>
    </div>
  );
}

/*
 * ==========================================
 * SCHEDULE ITEM
 * ==========================================
 */

function ScheduleItem({ schedule, selected, now, attendanceStatus, onClick }) {
  const start = createDateTime(schedule, getScheduleStartTime(schedule));

  const end = createDateTime(schedule, getScheduleEndTime(schedule));

  let timeStatus = "upcoming";

  if (start && end) {
    if (now >= start && now <= end) {
      timeStatus = "active";
    }

    if (now > end) {
      timeStatus = "finished";
    }
  }

  const isOnline =
    String(schedule.type_pertemuan || "").toUpperCase() === "ONLINE";

  const isFinishedAttendance = attendanceStatus === "checked-out";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        w-full
        border-l-2
        px-4
        py-4
        text-left
        transition-colors
        focus:outline-none
        sm:px-5

        ${
          selected
            ? `
              border-l-primary-500
              bg-primary-50
              dark:bg-gray-900
            `
            : `
              border-l-transparent
              hover:bg-background-tertiary
            `
        }
      `}
    >
      <div className="flex items-start gap-3">
        {/* TYPE ICON */}
        <div
          className={`
            mt-0.5
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-lg

            ${
              isOnline
                ? `
                  bg-info-light
                  text-info
                `
                : `
                  bg-success-light
                  text-success
                `
            }
          `}
        >
          {isOnline ? <MonitorIcon size={18} /> : <MapPinIcon size={18} />}
        </div>

        {/* CONTENT */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {/* CLASS NAME */}
            <p
              className={`
                truncate
                text-sm
                font-semibold

                ${
                  selected
                    ? `
                      text-primary-700
                      dark:text-primary-300
                    `
                    : "text-foreground"
                }
              `}
            >
              {schedule.nama_kelas || getBoosterName(schedule) || "Tanpa nama kelas"}
            </p>

            {/* CHECK-IN BADGE */}
            {selected && attendanceStatus === "checked-in" && (
              <span
                className="
                  inline-flex
                  shrink-0
                  items-center
                  gap-1
                  rounded-full
                  bg-success-light
                  px-2
                  py-0.5
                  text-[10px]
                  font-medium
                  text-success
                "
              >
                <CheckCircleIcon size={11} />
                Check-in
              </span>
            )}

            {/* FINISHED ATTENDANCE BADGE */}
            {selected && isFinishedAttendance && (
              <span
                className="
                  inline-flex
                  shrink-0
                  items-center
                  gap-1
                  rounded-full
                  bg-background-tertiary
                  px-2
                  py-0.5
                  text-[10px]
                  font-medium
                  text-foreground-muted
                "
              >
                <CheckCircleIcon size={11} />
                Selesai
              </span>
            )}
          </div>

          {/* TIME */}
          <div
            className={`
              mt-1
              flex
              items-center
              gap-1.5
              text-xs

              ${
                selected
                  ? `
                    text-primary-600
                    dark:text-primary-400
                  `
                  : "text-foreground-secondary"
              }
            `}
          >
            <ClockIcon size={13} />

            <span>
              {formatTime(getScheduleStartTime(schedule))} -{" "}
              {formatTime(getScheduleEndTime(schedule))} WIB
            </span>
          </div>

          {/* TYPE */}
          <div
            className="
              mt-1.5
              flex
              items-center
              gap-1.5
              text-[11px]
              font-medium
              text-foreground-muted
            "
          >
            {isOnline ? (
              <>
                <MonitorIcon size={12} />
                <span>Online</span>
              </>
            ) : (
              <>
                <MapPinIcon size={12} />
                <span>Offline</span>
              </>
            )}
          </div>

          {/* MENTOR */}
          <p
            className="
              mt-1
              truncate
              text-[11px]
              text-foreground-muted
            "
          >
            {schedule.nickname_mentor || schedule.nama_mentor || "Tanpa mentor"}
          </p>
        </div>

        {/* TIME STATUS */}
        <TimeStatusBadge status={timeStatus} />
      </div>
    </button>
  );
}

/*
 * ==========================================
 * STATUS BADGE
 * ==========================================
 */

function TimeStatusBadge({ status }) {
  if (status === "active") {
    return (
      <span
        className="
          shrink-0
          rounded-full
          bg-success-light
          px-2
          py-1
          text-[10px]
          font-medium
          text-success
        "
      >
        Berlangsung
      </span>
    );
  }

  if (status === "finished") {
    return (
      <span
        className="
          shrink-0
          rounded-full
          bg-background-tertiary
          px-2
          py-1
          text-[10px]
          font-medium
          text-foreground-muted
        "
      >
        Selesai
      </span>
    );
  }

  return (
    <span
      className="
        shrink-0
        rounded-full
        bg-warning-light
        px-2
        py-1
        text-[10px]
        font-medium
        text-warning
      "
    >
      Belum mulai
    </span>
  );
}

/*
 * ==========================================
 * EMPTY
 * ==========================================
 */

function EmptySchedule() {
  return (
    <div
      className="
        flex
        min-h-[280px]
        flex-col
        items-center
        justify-center
        px-6
        text-center
      "
    >
      <div
        className="
          flex
          h-12
          w-12
          items-center
          justify-center
          rounded-full
          bg-background-tertiary
          text-foreground-muted
        "
      >
        <CalendarBlankIcon size={22} />
      </div>

      <h3
        className="
          mt-3
          text-sm
          font-semibold
          text-foreground
        "
      >
        Tidak ada jadwal hari ini
      </h3>

      <p
        className="
          mt-1
          max-w-xs
          text-xs
          leading-relaxed
          text-foreground-muted
        "
      >
        Tidak terdapat jadwal aktif yang dapat digunakan untuk absensi hari ini.
      </p>
    </div>
  );
}

/*
 * ==========================================
 * DATE
 * ==========================================
 */

function createDateTime(schedule, time) {
  const date =
    schedule?.tanggal_efektif ||
    schedule?.tanggal_reschedule ||
    schedule?.tanggal;

  if (!date || !time) {
    return null;
  }

  const parsed = new Date(`${date}T${time}`);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed;
}
