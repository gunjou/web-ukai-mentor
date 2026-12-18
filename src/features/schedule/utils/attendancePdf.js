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
  getScheduleDate,
  getScheduleEndTime,
  getScheduleStartTime,
} from "../../../shared/lib/schedule";
import { getClassName } from "../../../shared/lib/session";

const STATUS_LABELS = {
  HADIR: "Hadir",
  IZIN: "Izin",
  SAKIT: "Sakit",
  ALPHA: "Alpha",
  BELUM: "Belum dicatat",
};

const STATUS_COLORS = {
  Hadir: PDF_COLORS.success,
  Izin: PDF_COLORS.warning,
  Sakit: PDF_COLORS.primary,
  Alpha: PDF_COLORS.danger,
};

function formatDate(date) {
  if (!date) return "-";
  const value = new Date(`${date}T00:00:00`);
  if (Number.isNaN(value.getTime())) return date;
  return value.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });
}

// Tanggal & jam check-in peserta; null bila kosong atau tidak valid
function formatCheckIn(value, options) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("id-ID", options).format(date);
}

// API mengirim yang belum dicatat sebagai ALPHA, maka sudah_absen diperiksa
function getStatus(participant) {
  return participant.sudah_absen ? participant.status_kehadiran : "BELUM";
}

// [label, jumlah] untuk kotak ringkasan
export function summarize(participants) {
  return [
    ["Total Peserta", participants.length],
    ...Object.entries(STATUS_LABELS).map(([status, label]) => [
      label,
      participants.filter((item) => getStatus(item) === status).length,
    ]),
  ];
}

function drawScheduleInfo(doc, schedule) {
  const rows = [
    ["Kelas", getClassName(schedule), "Mentor", schedule.nickname_mentor || schedule.nama_mentor || "-"],
    ["Tanggal", formatDate(getScheduleDate(schedule)), "Jenis Pertemuan", schedule.type_pertemuan || "-"],
    [
      "Waktu",
      `${formatTime(getScheduleStartTime(schedule))} - ${formatTime(getScheduleEndTime(schedule))}`,
      "ID Jadwal",
      String(schedule.id_jadwal || "-"),
    ],
  ];

  setFont(doc, "bold", 10, PDF_COLORS.black);
  doc.text("INFORMASI JADWAL", 14, 30);

  let y = 37;
  rows.forEach(([label1, value1, label2, value2]) => {
    [
      [label1, 14, "bold", PDF_COLORS.black],
      [value1, 42, "normal", PDF_COLORS.text],
      [label2, 110, "bold", PDF_COLORS.black],
      [value2, 145, "normal", PDF_COLORS.text],
    ].forEach(([text, x, style, color]) => {
      setFont(doc, style, 9, color);
      doc.text(text, x, y);
    });
    y += 6;
  });
  return y;
}

function drawSummary(doc, participants, y) {
  setFont(doc, "bold", 10, PDF_COLORS.black);
  doc.text("RINGKASAN KEHADIRAN", 14, y + 4);
  return drawSummaryBoxes(doc, summarize(participants), y + 10);
}

function drawAttendanceTable(doc, participants, startY) {
  autoTable(doc, {
    ...tableStyle(8, 3),
    startY,
    head: [["No.", "Nama Peserta", "Status", "Tanggal", "Pukul", "Accuracy"]],
    body: participants.map((participant, index) => [
      index + 1,
      participant.nickname || participant.nama || "-",
      STATUS_LABELS[getStatus(participant)],
      formatCheckIn(participant.check_in_at, { day: "2-digit", month: "short", year: "numeric" }) || "-",
      formatCheckIn(participant.check_in_at, { hour: "2-digit", minute: "2-digit", hour12: false }) || "-",
      participant.location_accuracy != null
        ? `${Number(participant.location_accuracy).toFixed(2)} m`
        : "-",
    ]),
    columnStyles: {
      0: { cellWidth: 12, halign: "center" },
      1: { cellWidth: 55 },
      2: { cellWidth: 30, halign: "center" },
      3: { cellWidth: 30, halign: "center" },
      4: { cellWidth: 25, halign: "center" },
      5: { cellWidth: 30, halign: "center" },
    },
    didParseCell({ section, column, cell }) {
      const color = STATUS_COLORS[cell.raw];
      if (section !== "body" || column.index !== 2 || !color) return;
      cell.styles.textColor = color;
      cell.styles.fontStyle = "bold";
    },
    didDrawPage() {
      drawFooter(doc, "Laporan Kehadiran Peserta", 10);
    },
  });
}

// reports: [{ schedule, participants }], satu per kelas; tiap kelas mulai di halaman baru.
export function exportAttendancePdf(reports) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();

  reports.forEach(({ schedule, participants }, index) => {
    if (index > 0) doc.addPage();
    drawPdfHeader(doc, pageWidth, {
      title: "LAPORAN KEHADIRAN",
      subtitle: formatDate(getScheduleDate(schedule)),
    });
    const y = drawSummary(doc, participants, drawScheduleInfo(doc, schedule));
    drawAttendanceTable(doc, participants, y);
  });

  drawGeneratedAt(doc, 15);

  const name = reports.length > 1 ? `${reports.length}-kelas` : getClassName(reports[0].schedule);
  const date = getScheduleDate(reports[0].schedule) || "tanggal";
  doc.save(`laporan-kehadiran-${toFileName(name)}-${date}.pdf`);
}
