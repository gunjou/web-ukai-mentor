import {
  BookOpenTextIcon,
  CalendarBlankIcon,
  ChartLineUpIcon,
  ExamIcon,
  FingerprintIcon,
  SquaresFourIcon,
  SwapIcon,
  SwatchesIcon,
  UserCheckIcon,
  UsersIcon,
} from "@phosphor-icons/react";

// Label sama dengan judul halamannya. Menyusut menjadi 3 menu seiring docs/SCOPE.md.
export const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: SquaresFourIcon },
  { to: "/my-attendance", label: "Absensi Mentor", icon: FingerprintIcon },
  { to: "/schedules", label: "Jadwal Pertemuan", icon: CalendarBlankIcon },
  { to: "/schedule-swaps", label: "Tukar & Pindah Jadwal", icon: SwapIcon },
  { to: "/attendance", label: "Kehadiran Peserta", icon: UserCheckIcon },
  {
    to: "/class-recap",
    label: "Rekap Kelas",
    icon: ChartLineUpIcon,
    waliKelasOnly: true,
  },
  { to: "/participants", label: "Peserta", icon: UsersIcon },
  { to: "/materi-progress", label: "Progress Materi", icon: BookOpenTextIcon },
  { to: "/tryout-arrears", label: "Tunggakan Tryout", icon: ExamIcon },
  // Katalog komponen, hanya saat development
  ...(process.env.NODE_ENV === "development"
    ? [{ to: "/ui", label: "UI", icon: SwatchesIcon }]
    : []),
];
