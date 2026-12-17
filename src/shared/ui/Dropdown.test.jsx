import { fireEvent, render, screen } from "@testing-library/react";

import Dropdown from "./Dropdown";

const options = [
  { value: "", label: "Semua kelas" },
  { value: "1", label: "Batch 1" },
  { value: "2", label: "Batch 2" },
  { value: "k", label: "Klinis" },
];

function setup(value = "1") {
  const onChange = jest.fn();
  const onOuterKey = jest.fn();
  render(
    <div onKeyDown={onOuterKey}>
      <Dropdown aria-label="Kelas" options={options} value={value} onChange={onChange} />
    </div>
  );
  const trigger = screen.getByRole("combobox", { name: "Kelas" });
  const press = (key) => fireEvent.keyDown(trigger, { key });
  return { onChange, onOuterKey, trigger, press };
}

test("klik membuka daftar dan memilih", () => {
  const { onChange, trigger } = setup();
  expect(trigger.textContent).toBe("Batch 1");
  fireEvent.click(trigger);
  expect(
    screen.getByRole("option", { name: "Batch 1" }).getAttribute("aria-selected")
  ).toBe("true");
  fireEvent.click(screen.getByRole("option", { name: "Klinis" }));
  expect(onChange).toHaveBeenCalledWith("k");
  expect(screen.queryByRole("listbox")).toBeNull();
});

test("keyboard: panah, ketik awal nama, dan Enter", () => {
  const { onChange, press } = setup();
  press("ArrowDown");
  press("ArrowDown");
  press("Enter");
  expect(onChange).toHaveBeenLastCalledWith("2");
  press("k");
  press("Enter");
  expect(onChange).toHaveBeenLastCalledWith("k");
});

test("Esc hanya menutup daftar, tidak sampai ke modal; klik di luar menutup", () => {
  const { onChange, onOuterKey, trigger, press } = setup();
  fireEvent.click(trigger);
  press("Escape");
  expect(screen.queryByRole("listbox")).toBeNull();
  expect(onOuterKey).not.toHaveBeenCalled();
  press("Escape");
  expect(onOuterKey).toHaveBeenCalledTimes(1);

  fireEvent.click(trigger);
  fireEvent.pointerDown(document.body);
  expect(screen.queryByRole("listbox")).toBeNull();
  expect(onChange).not.toHaveBeenCalled();
});
