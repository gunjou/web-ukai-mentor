import {
  CalendarBlankIcon,
  ChalkboardTeacherIcon,
  ClockIcon,
  SwapIcon,
  SwatchesIcon,
} from "@phosphor-icons/react";

// Label sama dengan judul halamannya.
export const NAV_ITEMS = [
  { to: "/dashboard", label: "Hari Ini", icon: ClockIcon },
  { to: "/schedules", label: "Jadwal", icon: CalendarBlankIcon },
  { to: "/schedule-swaps", label: "Tukar & Pindah", icon: SwapIcon },
  { to: "/classes", label: "Kelas", icon: ChalkboardTeacherIcon },
  // Katalog komponen, hanya saat development
  ...(process.env.NODE_ENV === "development"
    ? [{ to: "/ui", label: "UI", icon: SwatchesIcon }]
    : []),
];
