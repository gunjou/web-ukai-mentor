import { Link, Navigate, useParams } from "react-router-dom";
import {
  AppWindowIcon,
  BellRingingIcon,
  CalendarBlankIcon,
  CursorClickIcon,
  FunnelSimpleIcon,
  PaletteIcon,
  TableIcon,
  TextboxIcon,
} from "@phosphor-icons/react";

import PageFrame from "../../../shared/ui/PageFrame";
import PageHero from "../../../shared/ui/PageHero";
import ThemeButton from "../../../shared/ui/ThemeButton";
import ButtonSection from "../components/ButtonSection";
import DataSection from "../components/DataSection";
import FeedbackSection from "../components/FeedbackSection";
import FilterSection from "../components/FilterSection";
import FormSection from "../components/FormSection";
import FoundationSection from "../components/FoundationSection";
import ModalSection from "../components/ModalSection";
import ScheduleSection from "../components/ScheduleSection";

const SECTIONS = {
  dasar: { label: "Dasar", icon: PaletteIcon, Content: FoundationSection },
  tombol: { label: "Tombol", icon: CursorClickIcon, Content: ButtonSection },
  isian: { label: "Isian", icon: TextboxIcon, Content: FormSection },
  filter: { label: "Filter & tab", icon: FunnelSimpleIcon, Content: FilterSection },
  jadwal: { label: "Jadwal", icon: CalendarBlankIcon, Content: ScheduleSection },
  data: { label: "Data & kehadiran", icon: TableIcon, Content: DataSection },
  pesan: { label: "Pesan", icon: BellRingingIcon, Content: FeedbackSection },
  modal: { label: "Modal", icon: AppWindowIcon, Content: ModalSection },
};

const ITEMS = Object.entries(SECTIONS).map(([key, { label, icon }]) => ({
  to: `/ui/${key}`,
  label,
  icon,
}));

export default function UiPage() {
  const { section } = useParams();
  const current = Object.hasOwn(SECTIONS, section ?? "") && SECTIONS[section];

  if (!current) {
    return <Navigate to="/ui/dasar" replace />;
  }

  const { label, Content } = current;

  return (
    <PageFrame
      items={ITEMS}
      navFooter={
        <Link
          to="/"
          className="block rounded-full px-4 py-2.5 text-sm font-medium text-brand-fg hover:bg-white/10 hover:text-white"
        >
          Kembali ke aplikasi
        </Link>
      }
      tools={<ThemeButton />}
    >
      <PageHero title={label} />
      <Content />
    </PageFrame>
  );
}
