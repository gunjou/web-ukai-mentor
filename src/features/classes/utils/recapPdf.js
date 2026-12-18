import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import {
  drawPdfHeader,
  PDF_BRAND,
  PDF_COLORS,
  setFont,
  toFileName,
} from "../../../shared/lib/pdf";
import { getRateTone } from "./classes";

// PDF tiga rekapan kelas perwalian dan rekap kehadiran kelompok. Gayanya mengikuti slip payroll di backend.

const MARGIN = 14; // sama dengan drawPdfHeader
const BOTTOM = 20; // ruang footer
const PADDING = 1.8;
const FONT_SIZE = 7.5;
const LINE_HEIGHT = 3.04; // satu baris FONT_SIZE dalam mm
const SUB_SIZE = 6.5;
const SUB_HEIGHT = 3;
const RATE_COLORS = {
  success: PDF_BRAND.success,
  warning: PDF_BRAND.goldDark,
  danger: PDF_BRAND.maroon,
};

function formatNumber(value) {
  return Number(value ?? 0).toLocaleString("id-ID");
}

function formatDate(date) {
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

/*
 * Kolom: { title, width, get, getSub?, align?, getColor? }
 * getSub = teks kecil di bawah isi sel; getColor = warna, sekaligus ditebalkan.
 */
const NAME = {
  title: "Nama Peserta",
  width: "auto",
  align: "left",
  get: (row) => row.nama || "-",
  getSub: (row) => row.email,
};
const PHONE = { title: "No. HP", align: "left", get: (row) => row.no_hp || "-" };

const count = (title, key, width) => ({ title, width, get: (row) => formatNumber(row[key]) });
// Yang belum selesai
const missing = (title, key, width) => ({
  ...count(title, key, width),
  getColor: () => PDF_BRAND.maroon,
});
const rate = (title, key, width) => ({
  title,
  width,
  get: (row) => `${row[key]}%`,
  getColor: (row) => RATE_COLORS[getRateTone(row[key])],
});
const meetingType = (title, key) => ({
  title,
  width: 26,
  get: ({ [key]: value }) =>
    value.total_pertemuan ? `${value.hadir}/${value.terlaksana}` : "-",
  getSub: ({ [key]: value }) =>
    value.total_pertemuan
      ? `${value.persentase_hadir}% · ${value.persentase_keseluruhan}%`
      : null,
});

const REPORTS = {
  attendance: {
    title: "REKAP KEHADIRAN KELAS",
    label: "Rekap Kehadiran",
    hasPeriod: true,
    columns: [
      NAME,
      { ...PHONE, width: 28 },
      {
        title: "Terlaksana / Jadwal",
        width: 20,
        get: (row) => `${row.terlaksana}/${row.total_pertemuan}`,
      },
      count("Hadir", "hadir", 13),
      count("Izin", "izin", 12),
      count("Sakit", "sakit", 12),
      missing("Alpha", "alpha", 13),
      meetingType("Online", "online"),
      meetingType("Offline", "offline"),
      rate("Kehadiran (Terlaksana)", "persentase_hadir", 24),
      rate("Kehadiran (Keseluruhan)", "persentase_keseluruhan", 25),
    ],
    getCards: (summary) => [
      ["Kehadiran (Keseluruhan)", `${summary.overall}%`],
      ["Kehadiran (Terlaksana)", `${summary.rate}%`],
    ],
    notes: [
      "Terlaksana = jadwal yang sudah dimulai saat dokumen dicetak dan ada catatannya; Jadwal = seluruh jadwal pada periode.",
      "Peserta yang tidak absen pada jadwal yang sudah dimulai dihitung Alpha, kecuali mentornya tidak check-in: jadwal itu belum dicatat dan tidak masuk Terlaksana.",
      "Kehadiran (Terlaksana) = hadir ÷ pertemuan terlaksana; Kehadiran (Keseluruhan) = hadir ÷ seluruh jadwal periode.",
      "Kolom Online / Offline: hadir/terlaksana, di bawahnya persentase terlaksana · keseluruhan.",
      "Jadwal dihitung dari jadwal kelas dan jadwal kelompok belajar sejak peserta bergabung.",
    ],
  },
  materials: {
    title: "REKAP PROGRESS MATERI",
    label: "Rekap Progress Materi",
    columns: [
      NAME,
      { ...PHONE, width: 38 },
      count("Dibuka", "materi_dibuka", 33),
      missing("Belum Dibuka", "materi_belum_dibuka", 33),
      count("Total Materi", "total_materi", 33),
      rate("Progress", "progress_percentage", 33),
    ],
    getCards: (summary) => [
      ["Materi Belum Dibuka", formatNumber(summary.unopened)],
      ["Rata-rata Progress", `${summary.average}%`],
    ],
    notes: [
      "Total Materi = materi yang sudah bisa diakses kelas ini saat dokumen dicetak.",
      "Progress = materi dibuka ÷ total materi. Rata-rata Progress = rata-rata progress setiap peserta.",
    ],
  },
  tryouts: {
    title: "REKAP TUNGGAKAN TRYOUT",
    label: "Rekap Tunggakan Tryout",
    columns: [
      NAME,
      { ...PHONE, width: 38 },
      count("Soal Dikerjakan", "soal_dikerjakan", 33),
      missing("Tunggakan", "tunggakan", 33),
      count("Total Soal", "total_soal", 33),
      rate("Progress", "progress_percentage", 33),
    ],
    getCards: (summary) => [
      ["Soal Belum Dikerjakan", formatNumber(summary.total_tunggakan)],
      ["Rata-rata Progress", `${summary.rata_progress}%`],
    ],
    notes: [
      "Tunggakan = soal yang belum dikerjakan. Tryout yang aksesnya belum dimulai tidak dihitung.",
      "Progress = soal dikerjakan ÷ total soal. Rata-rata Progress = rata-rata progress setiap peserta.",
    ],
  },
};

REPORTS.groupAttendance = {
  ...REPORTS.attendance,
  title: "REKAP KEHADIRAN KELOMPOK",
  unit: "Kelompok",
  notes: [
    ...REPORTS.attendance.notes.slice(0, -1),
    "Jadwal dihitung dari semua jadwal kelompok ini, termasuk yang diajar mentor lain, sejak peserta bergabung.",
  ],
};

// Isi kartu ringkasan & tabel, urutan baris sesuai rows. view: kunci REPORTS.
export function getRecapReport(view, rows, summary) {
  const { columns, getCards } = REPORTS[view];

  return {
    cards: [["Total Peserta", String(rows.length)], ...getCards(summary)],
    head: ["No", ...columns.map((column) => column.title)],
    body: rows.map((row, index) => [index + 1, ...columns.map((column) => column.get(row))]),
  };
}

// Dua kolom; items: [[label, nilai]]. Mengembalikan y baris terakhir.
function drawInfo(doc, columns, startY) {
  columns.forEach((items, columnIndex) => {
    const x = columnIndex === 0 ? MARGIN : 155;
    items.forEach(([label, value], index) => {
      const y = startY + index * 5.5;
      setFont(doc, "normal", 7.5, PDF_BRAND.muted);
      doc.text(label, x, y);
      setFont(doc, "bold", 8.5, PDF_BRAND.text);
      doc.text(String(value || "-"), x + 28, y);
    });
  });
  return startY + (Math.max(...columns.map((items) => items.length)) - 1) * 5.5;
}

// Kartu terakhir disorot
function drawCards(doc, cards, y) {
  const gap = 1;
  const width = (doc.internal.pageSize.getWidth() - MARGIN * 2 - gap * (cards.length - 1)) / cards.length;

  cards.forEach(([label, value], index) => {
    const highlight = index === cards.length - 1;
    const x = MARGIN + index * (width + gap);
    doc.setFillColor(...(highlight ? PDF_BRAND.maroon : PDF_BRAND.cream));
    doc.rect(x, y, width, 16, "F");
    doc.setFillColor(...(highlight ? PDF_BRAND.maroonDark : PDF_BRAND.gold));
    doc.rect(x, y, width, 0.7, "F");
    setFont(doc, "normal", 7.5, highlight ? PDF_BRAND.goldLight : PDF_BRAND.muted);
    doc.text(label, x + width / 2, y + 6, { align: "center" });
    setFont(doc, "bold", 13, highlight ? PDF_COLORS.white : PDF_BRAND.maroonDark);
    doc.text(value, x + width / 2, y + 12.5, { align: "center" });
  });
  return y + 16;
}

function drawTable(doc, { head, body }, columns, rows, startY) {
  // Kolom pertama di tabel adalah nomor
  const getColumn = (index) => columns[index - 1];
  const getSub = (section, row, column) =>
    section === "body" ? getColumn(column.index)?.getSub?.(rows[row.index]) : null;

  autoTable(doc, {
    theme: "plain",
    startY,
    margin: { top: MARGIN, left: MARGIN, right: MARGIN, bottom: BOTTOM },
    head: [head],
    body,
    styles: {
      font: "helvetica",
      fontSize: FONT_SIZE,
      cellPadding: PADDING,
      valign: "middle",
      halign: "center",
      textColor: PDF_BRAND.text,
      lineColor: PDF_BRAND.border,
    },
    headStyles: {
      fillColor: PDF_BRAND.maroon,
      textColor: PDF_COLORS.white,
      fontStyle: "bold",
    },
    bodyStyles: { lineWidth: { bottom: 0.15 } },
    columnStyles: Object.fromEntries([
      [0, { cellWidth: 10 }],
      ...columns.map(({ width }, index) => [index + 1, { cellWidth: width }]),
    ]),
    didParseCell({ section, row, column, cell }) {
      const config = getColumn(column.index);
      if (config?.align) cell.styles.halign = config.align;
      if (section === "head") return;

      if (row.index % 2 === 1) cell.styles.fillColor = PDF_BRAND.zebra;
      if (config?.getColor) {
        cell.styles.fontStyle = "bold";
        cell.styles.textColor = config.getColor(rows[row.index]);
      }
      if (getSub(section, row, column)) {
        cell.styles.cellPadding = {
          top: PADDING,
          right: PADDING,
          bottom: PADDING + SUB_HEIGHT,
          left: PADDING,
        };
      }
    },
    // Teks kecil di bawah isi sel; satu sel autoTable hanya bisa satu gaya teks
    didDrawCell({ section, row, column, cell }) {
      const sub = getSub(section, row, column);
      if (!sub) return;
      const isLeft = getColumn(column.index).align === "left";
      const content = cell.text.length * LINE_HEIGHT + SUB_HEIGHT;
      setFont(doc, "normal", SUB_SIZE, PDF_BRAND.muted);
      // Email yang sangat panjang dikecilkan supaya tidak menabrak kolom sebelahnya
      const fit = (cell.width - PADDING * 2) / doc.getTextWidth(sub);
      if (fit < 1) doc.setFontSize(SUB_SIZE * fit);
      doc.text(
        sub,
        isLeft ? cell.x + PADDING : cell.x + cell.width / 2,
        cell.y + (cell.height + content) / 2 - 0.5,
        { align: isLeft ? "left" : "center" }
      );
    },
    // Sebagai garis sel, garis emas ini tertutup latar baris pertama
    didDrawPage({ table, pageNumber }) {
      const y = (pageNumber === 1 ? startY : MARGIN) + table.head[0].height;
      doc.setDrawColor(...PDF_BRAND.gold);
      doc.setLineWidth(0.5);
      doc.line(MARGIN, y, doc.internal.pageSize.getWidth() - MARGIN, y);
    },
  });
  return doc.lastAutoTable.finalY;
}

function drawNotes(doc, notes, startY) {
  const height = 4 * (notes.length + 1);
  let y = startY + 7;
  if (y + height > doc.internal.pageSize.getHeight() - BOTTOM) {
    doc.addPage();
    y = MARGIN + 4;
  }

  setFont(doc, "bold", 7, PDF_BRAND.maroon);
  doc.text("Catatan", MARGIN, y);
  setFont(doc, "normal", 7, PDF_BRAND.muted);
  notes.forEach((note, index) => doc.text(`${index + 1}. ${note}`, MARGIN, y + 4 * (index + 1)));
}

// Digambar terakhir karena memuat jumlah halaman
function drawFooters(doc, source, now) {
  const { width, height } = doc.internal.pageSize;
  const total = doc.internal.getNumberOfPages();
  const printedAt = now
    .toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" })
    .replace(/^(\d+)-(\d+)-(\d+) (\d+:\d+).*$/, "$3/$2/$1 $4");

  for (let page = 1; page <= total; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(...PDF_BRAND.gold);
    doc.setLineWidth(0.28);
    doc.line(MARGIN, height - 14, width - MARGIN, height - 14);
    setFont(doc, "normal", 7, PDF_BRAND.muted);
    doc.text(
      `Dokumen ini dibuat otomatis oleh sistem Syndrome Ukai pada ${printedAt} WIB  ·  ${source}`,
      MARGIN,
      height - 9.5
    );
    setFont(doc, "bold", 7, PDF_BRAND.maroon);
    doc.text(`Halaman ${page} dari ${total}`, width - MARGIN, height - 9.5, { align: "right" });
  }
}

// rows: seluruh peserta kelas/kelompok (name), sudah terurut. homeroomTeacher hanya untuk kelas. period: nama bulan, kosong = semua; hanya untuk kehadiran.
export function exportRecapPdf({ view, name, batch, homeroomTeacher, period, rows, summary }) {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const { title, label, unit = "Kelas", hasPeriod, columns, notes } = REPORTS[view];
  const report = getRecapReport(view, rows, summary);
  const now = new Date();
  const periodLabel = period || "Keseluruhan (ALL)";

  drawPdfHeader(doc, doc.internal.pageSize.getWidth(), {
    title,
    subtitle: hasPeriod ? `Periode ${periodLabel}` : `Data per ${formatDate(now)}`,
  });
  const infoEnd = drawInfo(
    doc,
    [
      [
        [unit, name],
        unit === "Kelas" ? ["Wali Kelas", homeroomTeacher] : ["Batch", batch],
      ],
      [
        ...(unit === "Kelas" ? [["Batch", batch]] : []),
        ...(hasPeriod ? [["Periode", periodLabel]] : []),
        ["Tanggal Cetak", formatDate(now)],
      ],
    ],
    34
  );
  const cardsEnd = drawCards(doc, report.cards, infoEnd + 6.5);

  setFont(doc, "bold", 10, PDF_BRAND.maroon);
  doc.text(`${label} Peserta`, MARGIN, cardsEnd + 9);
  drawNotes(doc, notes, drawTable(doc, report, columns, rows, cardsEnd + 12));
  // "Kelompok 1" tidak menjadi "Kelompok Kelompok 1"
  const hasUnit = name.toLowerCase().startsWith(unit.toLowerCase());
  drawFooters(doc, hasUnit ? name : `${unit} ${name}`, now);

  const suffix = period || now.toLocaleDateString("sv-SE");
  doc.save(`${[label, name, suffix].map(toFileName).join("-")}.pdf`);
}
