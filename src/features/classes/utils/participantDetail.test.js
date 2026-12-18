import {
  formatDay,
  getWhatsAppUrl,
  toAttendanceDetail,
  toMaterialDetail,
  toTryoutDetail,
} from "./participantDetail";

test("tautan WhatsApp hanya untuk nomor HP yang utuh", () => {
  expect(getWhatsAppUrl("081234567890")).toBe("https://wa.me/6281234567890");
  ["", null, undefined, "0895324+11", "0215551234", "+1202555"].forEach((phone) =>
    expect(getWhatsAppUrl(phone)).toBeNull()
  );
});

test("tanggal dibaca dari teks, tidak bergeser zona waktu", () => {
  expect(formatDay("2026-12-07T23:59:00")).toBe("7 Des 2026");
});

test("kehadiran: yang tidak hadir dulu, terbaru di atas; yang akan datang hanya di semua", () => {
  const statuses = ["ALPHA", "HADIR", "BELUM_DICATAT", "IZIN", "BELUM"];
  const sesi = statuses.map((status_kehadiran, id_jadwal) => ({ id_jadwal, status_kehadiran }));
  const { groups, all } = toAttendanceDetail({ peserta: {}, sesi });

  expect(groups.map(({ title, items }) => [title, items.map((item) => item.id_jadwal)])).toEqual([
    ["Tidak hadir", [3, 0]],
    ["Belum dicatat", [2]],
  ]);
  expect(all).toHaveLength(5);
});

test("materi per modul dan tryout: yang sudah selesai tidak ikut", () => {
  const materials = toMaterialDetail({
    summary: {},
    modul: [
      { nama_modul: "A", materi: [{ sudah_dibuka: true, last_opened_at: "2026-12-02T10:00:00" }] },
      {
        nama_modul: "B",
        materi: [
          { sudah_dibuka: false, last_opened_at: null },
          { sudah_dibuka: true, last_opened_at: "2026-12-05T10:00:00" },
        ],
      },
    ],
  });
  expect(materials.groups.map(({ title, items }) => [title, items.length])).toEqual([["B", 1]]);
  expect(materials.all).toHaveLength(3);
  expect(materials.summary.last_opened_at).toBe("2026-12-05T10:00:00");

  const open = { tunggakan: 5, sudah_berakhir: false };
  const ended = { tunggakan: 3, sudah_berakhir: true };
  const tryouts = [{ tunggakan: 0, sudah_berakhir: true }, ended, open];
  expect(toTryoutDetail({ summary: {}, tryouts }).groups).toEqual([
    { title: "Masih bisa dikerjakan", items: [open] },
    { title: "Sudah berakhir", items: [ended] },
  ]);
  expect(toTryoutDetail({ summary: {}, tryouts: [] }).groups).toEqual([]);
});
