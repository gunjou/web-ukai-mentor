import {
  BookOpenTextIcon,
  CalendarBlankIcon,
  ChalkboardTeacherIcon,
  ClockIcon,
  ExamIcon,
  SwapIcon,
  SwatchesIcon,
} from "@phosphor-icons/react";

// Label sama dengan judul halamannya. Menyusut menjadi 4 menu seiring docs/SCOPE.md.
export const NAV_ITEMS = [
  { to: "/dashboard", label: "Hari Ini", icon: ClockIcon },
  { to: "/schedules", label: "Jadwal", icon: CalendarBlankIcon },
  { to: "/schedule-swaps", label: "Tukar & Pindah", icon: SwapIcon },
  { to: "/classes", label: "Kelas", icon: ChalkboardTeacherIcon },
  { to: "/materi-progress", label: "Progress Materi", icon: BookOpenTextIcon },
  { to: "/tryout-arrears", label: "Tunggakan Tryout", icon: ExamIcon },
  // Katalog komponen, hanya saat development
  ...(process.env.NODE_ENV === "development"
    ? [{ to: "/ui", label: "UI", icon: SwatchesIcon }]
    : []),
];
