import { fireEvent, render, screen } from "@testing-library/react";

import Popover from "./Popover";

test("Esc menutup dan mengembalikan fokus; klik di luar juga menutup", () => {
  render(
    <Popover label="Akun" trigger="A">
      {() => <p>Isi panel</p>}
    </Popover>
  );
  const trigger = screen.getByRole("button", { name: "Akun" });

  fireEvent.click(trigger);
  fireEvent.mouseDown(screen.getByText("Isi panel"));
  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByText("Isi panel")).toBeNull();
  expect(document.activeElement).toBe(trigger);

  fireEvent.click(trigger);
  fireEvent.mouseDown(document.body);
  expect(screen.queryByText("Isi panel")).toBeNull();
});
