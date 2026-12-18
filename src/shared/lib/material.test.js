import { getDefaultTitle, isWebLink } from "./material";

test("judul bawaan mengikuti format materi admin", () => {
  const session = { tanggal_efektif: "2026-12-07", topik: "Farmakologi" };
  expect(getDefaultTitle(session, "Budi")).toBe("07 Des 26_Budi_Farmakologi");
  expect(getDefaultTitle({ ...session, topik: null })).toBe("07 Des 26_Materi Offline");
});

test("hanya link web yang diterima", () => {
  expect(isWebLink("https://drive.google.com/a")).toBe(true);
  // eslint-disable-next-line no-script-url -- memastikan link berbahaya ditolak
  expect(isWebLink("javascript:alert(1)")).toBe(false);
  expect(isWebLink(null)).toBe(false);
});
