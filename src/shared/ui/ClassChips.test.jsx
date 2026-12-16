import { fireEvent, render, screen } from "@testing-library/react";

import ClassChips from "./ClassChips";

test("lebih dari 6 kelas diringkas, bisa dibuka dan ditutup", () => {
  render(<ClassChips classes={["A", "B", "C", "D", "E", "F", "G", "H"]} />);
  expect(screen.queryByText("G")).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "+2 lainnya" }));
  expect(screen.getByText("H")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Ringkas" }));
  expect(screen.queryByText("G")).toBeNull();
});
