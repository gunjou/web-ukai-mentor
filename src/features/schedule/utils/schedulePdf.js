import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import {
  drawFooter,
  drawGeneratedAt,
  drawPdfHeader,
  drawSummaryBoxes,
  PDF_COLORS,
  setFont,
  tableStyle,
  toFileName,
} from "../../../shared/lib/pdf";
import {
  formatTime,
  getMeetingType,
  getScheduleDate,
  getScheduleEndTime,
  getScheduleStartTime,
  isRescheduled,
} from "../../../shared/lib/schedule";
import { getBoosterName } from "../../../shared/lib/target";

function formatDate(date) {
  if (!date) return "-";
  const value = new Date(`${String(date).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(value.getTime())) return date;
  return value.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatMonth(month) {
  if (!month) return "-";
  const value = new Date(`${month}-01T00:00:00`);
  if (Number.isNaN(value.getTime())) return month;
  return value.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
}

// BELUM_CHECK_IN -> Belum Check In
function formatAttendanceStatus(status) {
  if (!status) return "-";
  return String(status)
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function drawInfo(doc, { bulan, className, meetingType }) {
  const rows = [
    ["Periode", formatMonth(bulan)],
    ["Kelas", className || "Semua Kelas"],
    ["Tipe Pertemuan", meetingType && meetingType !== "all" ? meetingType : "Semua Tipe"],
  ];

  setFont(doc, "bold", 10, PDF_COLORS.black);
  doc.text("JADWAL PERTEMUAN WALI KELAS", 14, 30);

  let y = 37;
  rows.forEach(([label, value]) => {
    setFont(doc, "bold", 9, PDF_COLORS.black);
    doc.text(label, 14, y);
    setFont(doc, "normal", 9, PDF_COLORS.text);
    doc.text(`: ${value}`, 45, y);
    y += 6;
  });
  return y;
}

function summarize(schedules) {
  const countType = (type) => schedules.filter((item) => getMeetingType(item) === type).length;
  return [
    ["Total Jadwal", schedules.length],
    ["Total Kelas", new Set(schedules.map((item) => item.id_paketkelas)).size],
    ["Online", countType("ONLINE")],
    ["Offline", countType("OFFLINE")],
    ["Reschedule", schedules.filter(isRescheduled).length],
  ];
}

function toRow(schedule, index) {
  const start = formatTime(getScheduleStartTime(schedule));
  const end = formatTime(getScheduleEndTime(schedule));
  const note = isRescheduled(schedule)
    ? `Reschedule dari ${formatDate(schedule.tanggal)} ${formatTime(schedule.waktu_mulai)}-${formatTime(schedule.waktu_selesai)}`
    : "-";

  return [
    index + 1,
    formatDate(getScheduleDate(schedule)),
    `${start} - ${end}`,
    schedule.nama_kelas || schedule.nama_kelompok || getBoosterName(schedule) || "-",
    schedule.nickname_mentor || schedule.nama_mentor || "-",
    schedule.topik?.trim() || "-",
    getMeetingType(schedule),
    formatAttendanceStatus(schedule.status_absensi_mentor),
    note,
  ];
}

function drawScheduleTable(doc, schedules, startY) {
  autoTable(doc, {
    ...tableStyle(7.5, 2.5),
    startY,
    margin: { left: 14, right: 14, bottom: 16 },
    head: [["No.", "Tanggal", "Waktu (WIB)", "Kelas", "Mentor", "Topik", "Tipe", "Absensi Mentor", "Keterangan"]],
    body: schedules.map(toRow),
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      1: { cellWidth: 36 },
      2: { cellWidth: 22, halign: "center" },
      3: { cellWidth: 30 },
      4: { cellWidth: 34 },
      5: { cellWidth: "auto" },
      6: { cellWidth: 18, halign: "center" },
      7: { cellWidth: 26, halign: "center" },
      8: { cellWidth: 40 },
    },
    didDrawPage() {
      drawFooter(doc, "Jadwal Pertemuan Wali Kelas", 8);
    },
  });
}

function getSortKey(schedule) {
  return `${getScheduleDate(schedule) || ""} ${getScheduleStartTime(schedule) || ""} ${schedule.nama_kelas || ""}`;
}

/*
 * schedules: daftar jadwal flat (per kelas) dari GET /jadwal/wali-kelas
 * bulan: "YYYY-MM"; className: nama kelas yang difilter, kosong = semua kelas
 */
export function exportHomeroomSchedulePdf({ schedules = [], bulan, className, meetingType }) {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const sorted = [...schedules].sort((a, b) => getSortKey(a).localeCompare(getSortKey(b)));

  drawPdfHeader(doc, doc.internal.pageSize.getWidth(), {
    title: "JADWAL PERTEMUAN WALI KELAS",
    subtitle: `Periode ${formatMonth(bulan)}`,
  });
  const y = drawInfo(doc, { bulan, className, meetingType });
  drawScheduleTable(doc, sorted, drawSummaryBoxes(doc, summarize(sorted), y + 2));
  drawGeneratedAt(doc, 12); // di halaman terakhir

  doc.save(`jadwal-wali-kelas-${toFileName(className || "semua-kelas")}-${bulan || "periode"}.pdf`);
}
