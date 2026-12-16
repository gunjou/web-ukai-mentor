import { render, screen } from "@testing-library/react";

import WeekStrip from "./WeekStrip";

test.each([
  // 18.00 UTC = sudah lewat tengah malam WIB
  ["2026-12-16T18:00:00Z", "Kam17", "Sen14", "Min20"],
  // Minggu tetap milik minggu yang dimulai Senin sebelumnya, lintas tahun
  ["2027-01-03T05:00:00Z", "Min3", "Sen28", "Min3"],
])("minggu dari %s", (now, today, first, last) => {
  render(<WeekStrip now={new Date(now)} />);
  const days = screen.getAllByRole("listitem");

  expect(days).toHaveLength(7);
  expect(days[0].textContent).toBe(first);
  expect(days[6].textContent).toBe(last);
  expect(
    days.filter((day) => day.getAttribute("aria-current")).map((d) => d.textContent)
  ).toEqual([today]);
});
