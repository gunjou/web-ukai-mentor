import {
  ArrowSquareOutIcon,
  CalendarBlankIcon,
  CalendarDotsIcon,
  ClockIcon,
  FileTextIcon,
  MapPinIcon,
  PaperclipIcon,
  StackIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";

import {
  formatTime,
  formatScheduleDate,
  getMeetingType,
  getScheduleDate,
  getScheduleStartTime,
  getScheduleEndTime,
  isRescheduled,
  isOwnMentorSchedule,
} from "../../utils/schedule";

import Button from "../ui/Button";
import {
  getGroupLampiranCount,
  getLampiranGroup,
} from "../../services/jadwalMateriService";
import Modal from "../ui/Modal";
import { getBoosterName } from "../../utils/target";

export default function ScheduleDetailModal({
  open,
  schedule,
  onClose,
  onReschedule,
  canRescheduleSchedule,
  currentMentorName,
  onOpenMaterial,
  canManageMaterial,
  lampiranCounts = {},
}) {
  if (!schedule) {
    return null;
  }

  const groups = Array.isArray(schedule.groups) ? schedule.groups : [schedule];
  const totalClasses = groups.reduce(
    (total, group) => total + (group.classes?.length || 0),
    0
  );

  if (!totalClasses) {
    return null;
  }

  const groupDate = schedule.tanggal || groups[0]?.tanggal;
  const groupStartTime = schedule.waktu_mulai;
  const groupEndTime = schedule.waktu_selesai;
  const isMultiSchedule = Array.isArray(schedule.groups);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Detail Jadwal"
      description={
        isMultiSchedule
          ? `${groups.length} jadwal, ${totalClasses} kelas`
          : `${totalClasses} kelas dalam satu waktu pertemuan`
      }
      icon={CalendarBlankIcon}
      size="md"
      contentClassName="max-h-[70vh]"
      footer={
        <div className="flex justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Tutup
          </Button>
        </div>
      }
    >
      {/* =====================================
          GROUP SUMMARY
          ===================================== */}

      <div
        className="
          rounded-xl
          border
          border-border
          bg-background-tertiary
          p-4
        "
      >
        <div className="flex items-start gap-3">
          <div
            className="
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-lg
              bg-info-light
              text-info
            "
          >
            <StackIcon size={18} />
          </div>

          <div className="min-w-0 flex-1">
            <p
              className="
                text-[11px]
                font-medium
                uppercase
                tracking-wide
                text-foreground-muted
              "
            >
              Jadwal Pertemuan
            </p>

            <p
              className="
                mt-1
                text-sm
                font-semibold
                text-foreground
              "
            >
              {formatScheduleDate(groupDate)}
            </p>

            {!isMultiSchedule && (
              <p
                className="
                  mt-1
                  text-xs
                  text-foreground-secondary
                "
              >
                {formatTime(groupStartTime)}
                {" - "}
                {formatTime(groupEndTime)} WIB
              </p>
            )}
          </div>

          <span
            className="
              shrink-0
              rounded-full
              bg-background
              px-2.5
              py-1
              text-[10px]
              font-semibold
              text-foreground-secondary
            "
          >
            {totalClasses} kelas
          </span>
        </div>
      </div>

      {/* =====================================
          CLASS LIST
          ===================================== */}

      <div className="mt-4 space-y-3">
        {groups.map((group, groupIndex) => (
          <div key={`${group.id_jadwal || groupIndex}`}>
            <div className="mb-2 flex items-center justify-between gap-2">
              {isMultiSchedule ? (
                <p className="text-xs font-semibold text-foreground-secondary">
                  {formatTime(group.waktu_mulai)} -{" "}
                  {formatTime(group.waktu_selesai)} WIB
                </p>
              ) : (
                <span />
              )}
              {/* Lampiran berlaku untuk semua kelas di group ini */}
              {onOpenMaterial && (canManageMaterial?.(group) ?? true) && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => onOpenMaterial(group)}
                >
                  <PaperclipIcon size={14} />
                  Lampiran Materi
                </Button>
              )}
            </div>
            {getGroupLampiranCount(group, lampiranCounts) > 0 && (
              <GroupLampiranList group={group} />
            )}
            <div className="space-y-3">
              {(group.classes || []).map((item, index) => (
                <ScheduleClassCard
                  key={item.id_jadwal}
                  schedule={item}
                  index={index}
                  onReschedule={onReschedule}
                  canReschedule={canRescheduleSchedule?.(item) ?? true}
                  isOwnSchedule={isOwnMentorSchedule(item, currentMentorName)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}

/*
 * ==========================================
 * SCHEDULE CLASS CARD
 * ==========================================
 */

function ScheduleClassCard({
  schedule,
  index,
  onReschedule,
  canReschedule,
  isOwnSchedule,
}) {
  const meetingType = getMeetingType(schedule);
  const rescheduled = isRescheduled(schedule);

  const scheduleDate = getScheduleDate(schedule);
  const startTime = getScheduleStartTime(schedule);
  const endTime = getScheduleEndTime(schedule);

  return (
    <div
      className={`
          group
          rounded-xl
          border
          p-4
          transition-all
          duration-200
          hover:border-primary-500/30
          hover:shadow-sm

          ${
            rescheduled
              ? `
                border-warning/30
                bg-warning-light/30
              `
              : `
                border-border
                bg-card
              `
          }
        `}
    >
      {/* =====================================
          CLASS HEADER
          ===================================== */}

      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className={`
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-lg
              text-xs
              font-bold

              ${
                rescheduled
                  ? "bg-warning/10 text-warning"
                  : "bg-background-tertiary text-foreground-muted"
              }
            `}
          >
            {index + 1}
          </div>

          <div className="min-w-0">
            <p
              className="
                text-[11px]
                font-medium
                uppercase
                tracking-wide
                text-foreground-muted
              "
            >
              Kelas / Kelompok Belajar
            </p>

            <h3
              className="
                mt-0.5
                truncate
                text-sm
                font-semibold
                text-foreground
              "
            >
              {schedule.nama_kelas || schedule.nama_kelompok || getBoosterName(schedule) || "-"}
            </h3>
            {isOwnSchedule && (
              <span className="mt-1 inline-flex rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-semibold text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
                Jadwal mengajar Anda
              </span>
            )}
          </div>
        </div>

        <MeetingTypeBadge type={meetingType} />
      </div>

      {/* =====================================
          MAIN INFORMATION
          ===================================== */}

      <div className="mt-4 space-y-2">
        <InfoRow
          icon={FileTextIcon}
          label="Nama Mentor"
          value={schedule.nama_mentor || "-"}
        />
        <InfoRow
          icon={CalendarBlankIcon}
          label="Tanggal efektif"
          value={formatScheduleDate(scheduleDate)}
        />

        <InfoRow
          icon={ClockIcon}
          label="Waktu efektif"
          value={`
            ${formatTime(startTime)}
            -
            ${formatTime(endTime)} WIB
          `}
        />

        <InfoRow icon={FileTextIcon} label="Topik" value={schedule.topik || "-"} />

        <InfoRow
          icon={FileTextIcon}
          label="Catatan"
          value={schedule.catatan || "-"}
        />
      </div>

      {/* =====================================
          RESCHEDULE INFORMATION
          ===================================== */}

      {rescheduled && (
        <div
          className="
            mt-4
            rounded-lg
            border
            border-warning/30
            bg-warning/5
            p-3
          "
        >
          <div className="flex items-start gap-2.5">
            <CalendarDotsIcon size={16} className="mt-0.5 shrink-0 text-warning" />

            <div className="min-w-0">
              <p
                className="
                  text-xs
                  font-semibold
                  text-warning
                "
              >
                Jadwal telah di-reschedule
              </p>

              <p
                className="
                  mt-0.5
                  text-[11px]
                  leading-relaxed
                  text-foreground-secondary
                "
              >
                Jadwal efektif kelas ini berbeda dengan jadwal awal.
              </p>
            </div>
          </div>

          <div
            className="
              mt-3
              grid
              gap-2
              sm:grid-cols-2
            "
          >
            <ScheduleTimeBox
              title="Jadwal awal"
              date={schedule.tanggal}
              start={schedule.waktu_mulai}
              end={schedule.waktu_selesai}
            />

            <ScheduleTimeBox
              title="Jadwal reschedule"
              date={schedule.tanggal_reschedule}
              start={schedule.waktu_mulai_reschedule}
              end={schedule.waktu_selesai_reschedule}
            />
          </div>
        </div>
      )}

      {/* =====================================
          STATUS & ACTION
          ===================================== */}

      <div
        className="
          mt-4
          flex
          flex-col
          gap-3
          rounded-lg
          border
          border-border
          px-3
          py-3
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >
        <div className="flex items-center justify-between gap-3 sm:justify-start">
          <span
            className="
              text-xs
              text-foreground-secondary
            "
          >
            Status jadwal
          </span>

          <StatusBadge status={schedule.status} />
        </div>

        {/* Tombol disembunyikan jika parent tidak mengizinkan reschedule */}
        {onReschedule && canReschedule && (
          <Button
            type="button"
            size="sm"
            variant={rescheduled ? "outline" : "default"}
            onClick={() => onReschedule(schedule)}
          >
            <CalendarDotsIcon size={14} />
            {rescheduled ? "Ubah Reschedule" : "Reschedule"}
          </Button>
        )}
      </div>
    </div>
  );
}

/*
 * ==========================================
 * INFO ROW
 * ==========================================
 */

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div
      className="
        flex
        items-center
        gap-3
        rounded-lg
        border
        border-border
        px-3
        py-2.5
      "
    >
      <div
        className="
          flex
          h-8
          w-8
          shrink-0
          items-center
          justify-center
          rounded-lg
          bg-background-tertiary
          text-foreground-muted
        "
      >
        <Icon size={15} />
      </div>

      <div className="min-w-0">
        <p
          className="
            text-[10px]
            text-foreground-muted
          "
        >
          {label}
        </p>

        <p
          className="
            mt-0.5
            text-xs
            font-medium
            text-foreground
          "
        >
          {value}
        </p>
      </div>
    </div>
  );
}

/*
 * ==========================================
 * MEETING TYPE
 * ==========================================
 */

function MeetingTypeBadge({ type }) {
  const isOffline = type === "OFFLINE";

  return (
    <div
      className={`
        inline-flex
        shrink-0
        items-center
        gap-1.5
        rounded-full
        px-2.5
        py-1
        text-[10px]
        font-semibold

        ${
          isOffline
            ? `
              bg-primary-100
              text-primary-700
              dark:bg-primary-900/40
              dark:text-primary-300
            `
            : `
              bg-info-light
              text-info
            `
        }
      `}
    >
      {isOffline ? <MapPinIcon size={12} /> : <VideoCameraIcon size={12} />}

      {type}
    </div>
  );
}

/*
 * ==========================================
 * STATUS
 * ==========================================
 */

function StatusBadge({ status }) {
  const active = Number(status) === 1;

  return (
    <span
      className={`
        inline-flex
        items-center
        gap-1.5
        rounded-full
        px-2.5
        py-1
        text-xs
        font-medium

        ${
          active
            ? `
              bg-success-light
              text-success
            `
            : `
              bg-background-tertiary
              text-foreground-muted
            `
        }
      `}
    >
      <span
        className={`
          h-1.5
          w-1.5
          rounded-full
          ${active ? "bg-success" : "bg-foreground-muted"}
        `}
      />

      {active ? "Aktif" : "Tidak aktif"}
    </span>
  );
}

/*
 * ==========================================
 * SCHEDULE TIME BOX
 * ==========================================
 */

function ScheduleTimeBox({ title, date, start, end }) {
  return (
    <div
      className="
        rounded-lg
        border
        border-warning/20
        bg-card
        p-3
      "
    >
      <p
        className="
          text-[9px]
          font-semibold
          uppercase
          tracking-wide
          text-foreground-muted
        "
      >
        {title}
      </p>

      <p
        className="
          mt-1
          text-[11px]
          font-medium
          text-foreground
        "
      >
        {formatScheduleDate(date)}
      </p>

      <p
        className="
          mt-0.5
          text-[11px]
          text-foreground-secondary
        "
      >
        {formatTime(start)}
        {" - "}
        {formatTime(end)} WIB
      </p>
    </div>
  );
}

/*
 * ==========================================
 * LAMPIRAN MATERI (read-only) PER GROUP
 * Hanya dirender bila summary menyebut ada lampiran (jadwal milik mentor).
 * ==========================================
 */

function GroupLampiranList({ group }) {
  const [items, setItems] = useState(null);

  useEffect(() => {
    let active = true;
    const ids = (group.classes || []).map((item) => item.id_jadwal).filter(Boolean);
    getLampiranGroup(ids)
      .then((data) => active && setItems(data))
      .catch(() => active && setItems([]));
    return () => {
      active = false;
    };
  }, [group]);

  return (
    <div className="mb-3 rounded-xl border border-success/30 bg-success-light/40 p-3">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-success">
        <PaperclipIcon size={13} />
        Lampiran Materi{items ? ` (${items.length})` : ""}
      </p>

      {items === null ? (
        <div className="h-8 animate-pulse rounded-lg bg-background-tertiary" aria-busy="true" />
      ) : items.length === 0 ? (
        <p className="text-xs text-foreground-muted">Belum ada materi terlampir.</p>
      ) : (
        <ul className="space-y-1.5">
          {items.map((item) => {
            const Icon = item.tipe_materi === "video" ? VideoCameraIcon : FileTextIcon;
            const href = /^https?:\/\//.test(item.url_file || "") ? item.url_file : null;
            return (
              <li key={item.id_materi} className="flex items-center gap-2 text-sm">
                <Icon size={14} className="shrink-0 text-foreground-secondary" />
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-w-0 items-center gap-1 font-medium text-foreground hover:text-primary-600"
                  >
                    <span className="truncate">{item.judul}</span>
                    <ArrowSquareOutIcon size={11} className="shrink-0" />
                  </a>
                ) : (
                  <span className="truncate font-medium text-foreground">{item.judul}</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
