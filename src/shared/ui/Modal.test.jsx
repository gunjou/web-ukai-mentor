import { fireEvent, render, screen } from "@testing-library/react";

import Modal from "./Modal";

// jsdom belum punya showModal/close
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };
});

test("Esc dan klik latar menutup, kecuali sedang menyimpan", () => {
  const onClose = jest.fn();
  const { rerender } = render(<Modal open busy title="Uji" onClose={onClose} />);
  const dialog = screen.getByRole("dialog");

  fireEvent.keyDown(dialog, { key: "Escape" });
  fireEvent.mouseDown(dialog);
  dialog.close();
  fireEvent(dialog, new Event("close"));
  expect(dialog.open).toBe(true);
  expect(onClose).not.toHaveBeenCalled();

  rerender(<Modal open title="Uji" onClose={onClose} />);
  fireEvent.mouseDown(screen.getByText("Uji"));
  expect(onClose).not.toHaveBeenCalled();

  fireEvent.keyDown(dialog, { key: "Escape" });
  fireEvent.mouseDown(dialog);
  expect(onClose).toHaveBeenCalledTimes(2);
});

test("menutup modal di dalam modal tidak menutup induknya", () => {
  const onClose = jest.fn();
  render(
    <Modal open title="Induk" onClose={onClose}>
      <Modal open title="Anak" onClose={() => {}} />
    </Modal>
  );
  fireEvent(screen.getByRole("dialog", { name: "Anak" }), new Event("close"));
  expect(onClose).not.toHaveBeenCalled();
});
