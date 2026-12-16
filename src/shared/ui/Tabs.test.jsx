import { fireEvent, render, screen } from "@testing-library/react";

import Tabs from "./Tabs";

test("panah kiri dari tab pertama berputar ke tab terakhir", () => {
  const onChange = jest.fn();
  render(
    <Tabs
      label="Uji"
      value="a"
      onChange={onChange}
      tabs={[
        { value: "a", label: "A" },
        { value: "b", label: "B" },
      ]}
    />
  );

  fireEvent.keyDown(screen.getByRole("tab", { name: "A" }), { key: "ArrowLeft" });
  expect(onChange).toHaveBeenCalledWith("b");
  expect(document.activeElement).toBe(screen.getByRole("tab", { name: "B" }));
});
