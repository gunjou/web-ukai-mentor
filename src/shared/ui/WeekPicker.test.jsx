import { fireEvent, render, screen } from "@testing-library/react";

import WeekPicker from "./WeekPicker";

test("pindah minggu melewati pergantian tahun dan mengirim tanggal yang benar", () => {
  const onChange = jest.fn();
  // 23.30 UTC Rabu = Kamis 31 Des WIB
  render(
    <WeekPicker
      now={new Date("2026-12-30T23:30:00Z")}
      value="2026-12-31"
      onChange={onChange}
    />
  );

  expect(
    screen.getByRole("button", { pressed: true }).getAttribute("aria-current")
  ).toBe("date");

  fireEvent.click(screen.getByLabelText("Minggu berikutnya"));
  screen.getByText("Januari 2027");
  expect(screen.queryByRole("button", { pressed: true })).toBeNull();

  fireEvent.click(screen.getByText("4"));
  expect(onChange).toHaveBeenCalledWith("2027-01-04");
});
