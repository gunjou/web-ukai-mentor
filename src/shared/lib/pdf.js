// Header PDF bergaya slip payroll: logo + brand (kiri), judul + subjudul (kanan), garis marun + emas.
// Logo: salinan api/assets/logo_syndrome.png diperkecil ke 160px (base64 agar addImage tetap sinkron).
const LOGO_PNG = "data:image/png;base64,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";

// Warna slip payroll di backend (api/export/e_slip_payroll.py)
export const PDF_BRAND = {
  gold: [211, 140, 15],
  goldDark: [168, 111, 11],
  goldLight: [243, 217, 164],
  maroon: [143, 27, 27],
  maroonDark: [110, 20, 20],
  cream: [251, 244, 230],
  zebra: [253, 250, 244],
  border: [234, 217, 191],
  text: [43, 29, 26],
  muted: [122, 106, 96],
  success: [47, 125, 79],
};

export function drawPdfHeader(doc, pageWidth, { title, subtitle }) {
  const left = 14;
  const right = pageWidth - 14;
  const logoSize = 14;

  doc.addImage(LOGO_PNG, "PNG", left, 8, logoSize, logoSize);

  const brandX = left + logoSize + 3;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(...PDF_BRAND.gold);
  doc.text("Syndrome Ukai", brandX, 14.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...PDF_BRAND.muted);
  doc.text("LEARN • GROW • BE THE BEST", brandX, 19);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...PDF_BRAND.maroon);
  doc.text(title, right, 14.5, { align: "right" });

  if (subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...PDF_BRAND.goldDark);
    doc.text(subtitle, right, 19, { align: "right" });
  }

  // Garis ganda: marun tebal + emas tipis
  doc.setDrawColor(...PDF_BRAND.maroon);
  doc.setLineWidth(0.7);
  doc.line(left, 24, right, 24);

  doc.setDrawColor(...PDF_BRAND.gold);
  doc.setLineWidth(0.28);
  doc.line(left, 25.2, right, 25.2);
}

export const PDF_COLORS = {
  primary: [211, 140, 14],
  black: [0, 0, 0],
  text: [40, 40, 40],
  muted: [100, 100, 100],
  lightMuted: [120, 120, 120],
  border: [220, 220, 220],
  lightBg: [248, 249, 250],
  alternateRow: [248, 250, 252],
  white: [255, 255, 255],
  success: [22, 128, 70],
  warning: [180, 120, 0],
  danger: [190, 40, 40],
};

export function setFont(doc, style = "normal", size = 9, color = PDF_COLORS.text) {
  doc.setFont("helvetica", style);
  doc.setFontSize(size);
  doc.setTextColor(...color);
}

// bottom: jarak teks dari tepi bawah halaman (mm)
export function drawFooter(doc, label, bottom) {
  const { width, height } = doc.internal.pageSize;
  setFont(doc, "normal", 7, PDF_COLORS.lightMuted);
  doc.text(`${label} • Halaman ${doc.internal.getNumberOfPages()}`, width / 2, height - bottom, {
    align: "center",
  });
}

export function drawGeneratedAt(doc, bottom) {
  const generatedAt = new Date().toLocaleString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  setFont(doc, "normal", 7, [110, 110, 110]);
  doc.text(`Dicetak pada ${generatedAt}`, 14, doc.internal.pageSize.height - bottom);
}

// Kotak ringkasan sejajar selebar halaman; items: [[label, nilai]]. Mengembalikan y berikutnya.
export function drawSummaryBoxes(doc, items, y) {
  const width = (doc.internal.pageSize.getWidth() - 28) / items.length;
  items.forEach(([label, value], index) => {
    const x = 14 + index * width;
    doc.setDrawColor(...PDF_COLORS.border);
    doc.setFillColor(...PDF_COLORS.lightBg);
    doc.roundedRect(x, y, width - 3, 17, 2, 2, "FD");
    setFont(doc, "normal", 7.5, PDF_COLORS.muted);
    doc.text(label, x + 4, y + 6);
    setFont(doc, "bold", 11, PDF_COLORS.black);
    doc.text(String(value), x + 4, y + 13);
  });
  return y + 25;
}

export function tableStyle(fontSize, cellPadding) {
  return {
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize,
      cellPadding,
      lineColor: PDF_COLORS.border,
      lineWidth: 0.2,
      textColor: PDF_COLORS.text,
      valign: "middle",
    },
    headStyles: {
      fillColor: PDF_COLORS.primary,
      textColor: PDF_COLORS.white,
      fontStyle: "bold",
      halign: "center",
    },
    alternateRowStyles: { fillColor: PDF_COLORS.alternateRow },
  };
}

export function toFileName(value) {
  return String(value || "")
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}
