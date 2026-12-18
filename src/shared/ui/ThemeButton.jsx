import { MoonIcon, SunIcon } from "@phosphor-icons/react";

import { useTheme } from "../context/ThemeContext";
import { BRAND_BUTTON } from "./brandButton";

export default function ThemeButton() {
  const { isDark, toggleTheme } = useTheme();
  const Icon = isDark ? SunIcon : MoonIcon;
  const label = isDark ? "Tema terang" : "Tema gelap";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={BRAND_BUTTON}
    >
      <Icon size={18} aria-hidden="true" />
    </button>
  );
}
