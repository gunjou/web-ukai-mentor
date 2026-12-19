import { groupProofs } from "./proof";

const record = (className, checkInAt, checkOutAt, photo = true) => ({
  className,
  check_in_at: checkInAt,
  evidence_checkin_url: checkInAt && photo ? `https://cdn/${className}-in.jpg` : null,
  check_out_at: checkOutAt,
  evidence_checkout_url: checkOutAt && photo ? `https://cdn/${className}-out.jpg` : null,
});
const IN = "2026-12-03T19:02:58";
const OUT = "2026-12-03T21:00:10";

test("satu aksi untuk beberapa kelas cukup satu pasang foto", () => {
  expect(
    groupProofs([record("A", IN, OUT), record("B", "2026-12-03T19:03:04", OUT)])
  ).toEqual([
    {
      classNames: ["A", "B"],
      checkIn: { at: IN, url: "https://cdn/A-in.jpg" },
      checkOut: { at: OUT, url: "https://cdn/A-out.jpg" },
    },
  ]);
});

test("catatan berbeda dipisah per kelas", () => {
  const groups = groupProofs([
    record("A", IN, OUT),
    record("B", IN, null),
    record("C", null, null),
    record("D", "2026-12-03T19:30:00", OUT),
    record("E", IN, OUT, false),
  ]);
  expect(groups.map((group) => group.classNames)).toEqual([["A"], ["B"], ["C"], ["D"], ["E"]]);
  expect(groups[1].checkOut).toEqual({ at: null, url: null });
});
