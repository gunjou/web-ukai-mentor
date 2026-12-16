import {
  ArrowsClockwiseIcon,
  BellIcon,
  CalendarBlankIcon,
  ClockIcon,
  FilePdfIcon,
  FingerprintIcon,
  MapPinIcon,
  SwapIcon,
  UserCheckIcon,
  UsersIcon,
} from "@phosphor-icons/react";

import { Sheet, Specimen } from "./Specimen";

const ICONS = [
  CalendarBlankIcon,
  FingerprintIcon,
  UserCheckIcon,
  UsersIcon,
  SwapIcon,
  ClockIcon,
  MapPinIcon,
  BellIcon,
  FilePdfIcon,
  ArrowsClockwiseIcon,
];

const ICON_WEIGHTS = [
  ["bold", "Umum: tombol, isian, menu"],
  ["fill", "Menu aktif, toast"],
  ["duotone", "Kepala modal"],
];

const COLORS = [
  ["bg-brand", "brand", "Bingkai, hero"],
  ["bg-brand-dark", "brand-dark", "Merah tua"],
  ["bg-accent", "accent", "Aksi utama, hari ini"],
  ["bg-accent-50", "accent-50", "Latar terpilih"],
  ["bg-surface", "surface", "Latar area kerja"],
  ["bg-card", "card", "Kartu, panel"],
  ["bg-line", "line", "Garis pemisah"],
  ["bg-fg", "fg", "Teks utama"],
  ["bg-fg-muted", "fg-muted", "Teks sekunder"],
  ["bg-success", "success", "Berhasil, hadir"],
  ["bg-info", "info", "Info, online"],
  ["bg-warning", "warning", "Peringatan, izin"],
  ["bg-danger", "danger", "Error, alpha"],
];

const TYPE = [
  ["28 / bold", "text-[28px] font-bold leading-tight", "Jadwal minggu ini"],
  ["20 / extrabold", "text-xl font-extrabold", "Ajukan tukar jadwal"],
  ["16 / bold", "text-base font-bold", "Kelas Reguler A"],
  ["14 / regular", "text-sm", "Kehadiran disimpan setelah semua peserta diisi."],
  ["13 / semibold", "text-[13px] font-semibold", "Alasan pengajuan"],
];

export default function FoundationSection() {
  return (
    <Sheet>
      <Specimen
        name="Proporsi 60-30-10"
        rule="Netral mendominasi, merah membingkai, kuning hanya untuk satu hal terpenting."
      >
        <div className="flex h-40 overflow-hidden rounded-2xl border border-line text-[28px] font-extrabold tabular-nums md:h-56 md:text-[40px]">
          <div className="w-[60%] bg-surface p-4">60</div>
          <div className="w-[30%] bg-brand p-4 text-white">30</div>
          <div className="w-[10%] bg-accent pt-4 text-center text-lg text-ink md:text-2xl">
            10
          </div>
        </div>
      </Specimen>

      <Specimen
        name="Warna"
        rule="Selalu lewat token. Nilainya ikut berganti di tema gelap."
      >
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {COLORS.map(([swatch, name, use]) => (
            <li key={name} className="flex items-center gap-3 py-2">
              <span
                className={`h-10 w-16 shrink-0 rounded-lg border border-line ${swatch}`}
              />
              <span className="text-sm font-bold">
                {name}
                <span className="block text-[13px] font-normal text-fg-subtle">
                  {use}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Specimen>

      <Specimen
        name="Huruf"
        rule="Plus Jakarta Sans. Hierarki dari ukuran dan ketebalan, bukan warna."
      >
        <dl className="divide-y divide-line border-y border-line">
          {TYPE.map(([name, style, sample]) => (
            <div
              key={name}
              className="grid items-baseline gap-1 py-3 sm:grid-cols-[120px_1fr]"
            >
              <dt className="text-[13px] tabular-nums text-fg-subtle">{name}</dt>
              <dd className={style}>{sample}</dd>
            </div>
          ))}
        </dl>
      </Specimen>

      <Specimen
        name="Ikon"
        rule="Phosphor. Ketebalan menandai peran, bukan selera per halaman."
      >
        <dl className="divide-y divide-line border-y border-line">
          {ICON_WEIGHTS.map(([weight, use]) => (
            <div
              key={weight}
              className="grid items-center gap-3 py-4 sm:grid-cols-[200px_1fr]"
            >
              <dt className="text-sm font-bold">
                {weight}
                <span className="block text-[13px] font-normal text-fg-subtle">
                  {use}
                </span>
              </dt>
              <dd className="flex flex-wrap gap-4">
                {ICONS.map((Icon) => (
                  <Icon
                    key={Icon.displayName}
                    size={24}
                    weight={weight}
                    aria-hidden="true"
                  />
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </Specimen>

      <Specimen
        name="Bentuk"
        rule="Sudut menandai fungsi, jadi jangan ditukar."
      >
        <div className="grid gap-4 text-sm font-semibold sm:grid-cols-3">
          <div className="grid h-24 place-items-center rounded-2xl border border-fg-subtle">
            Kartu, 16px
          </div>
          <div className="grid h-24 place-items-center rounded-[10px] border border-fg-subtle">
            Isian, 10px
          </div>
          <div className="grid h-24 place-items-center rounded-full border border-fg-subtle">
            Tombol, penuh
          </div>
        </div>
      </Specimen>
    </Sheet>
  );
}
