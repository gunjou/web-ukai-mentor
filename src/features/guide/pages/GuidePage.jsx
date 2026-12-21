import { useState } from "react";
import { CaretDownIcon } from "@phosphor-icons/react";

import useMediaQuery from "../../../shared/hooks/useMediaQuery";
import { cn } from "../../../shared/lib/cn";
import PageHero from "../../../shared/ui/PageHero";
import Segmented from "../../../shared/ui/Segmented";
import { GUIDES } from "../data/guides";

const VIEWS = [
  { value: "hp", label: "Mobile" },
  { value: "laptop", label: "Desktop" },
];

// Ukuran asli gambar, sama dengan VIEWS di scripts/panduan/screenshot.mjs
const SIZES = {
  hp: { width: 390, height: 780, className: "max-w-[280px]" },
  laptop: { width: 1280, height: 800, className: "max-w-[800px]" },
};

function Topic({ title, steps, notes, view }) {
  const { className, ...size } = SIZES[view];

  return (
    <details className="group border-t border-line">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 text-sm font-semibold hover:bg-surface focus-visible:!outline-offset-[-2px] md:px-6 [&::-webkit-details-marker]:hidden">
        {title}
        <CaretDownIcon
          size={16}
          aria-hidden="true"
          className="shrink-0 text-fg-subtle group-open:rotate-180"
        />
      </summary>
      <div className="max-w-4xl px-5 pb-6 pt-2 text-sm md:px-6">
        <ol className="list-decimal space-y-4 pl-5 marker:font-bold">
          {steps.map(({ text, image, alt }) => (
            <li key={text} className="pl-1">
              {text}
              {image && (
                <img
                  key={view}
                  src={`${process.env.PUBLIC_URL}/guide-images/${image}-${view}.webp`}
                  alt={alt}
                  {...size}
                  loading="lazy"
                  className={cn(
                    "mt-3 h-auto w-full rounded-2xl border border-line",
                    className
                  )}
                />
              )}
            </li>
          ))}
        </ol>
        <h3 className="mt-6 font-semibold">Perlu diketahui</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-fg-muted">
          {notes.map((note) => (
            <li key={note} className="pl-1">
              {note}
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}

export default function GuidePage() {
  const isWide = useMediaQuery("(min-width: 1024px)");
  // null = ikuti perangkat yang dipakai
  const [selected, setSelected] = useState(null);
  const view = selected ?? (isWide ? "laptop" : "hp");

  return (
    <div className="space-y-4">
      <PageHero
        title="Panduan"
        action={
          <Segmented
            label="Tampilan gambar"
            options={VIEWS}
            value={view}
            onChange={setSelected}
          />
        }
      />
      {GUIDES.map(({ menu, icon: Icon, topics }) => (
        <section
          key={menu}
          aria-label={menu}
          className="overflow-hidden rounded-2xl border border-line bg-card"
        >
          <h2 className="flex items-center gap-2.5 px-5 py-4 text-base font-bold md:px-6">
            <Icon size={20} aria-hidden="true" className="shrink-0 text-accent-dark" />
            {menu}
          </h2>
          {topics.map((topic) => (
            <Topic key={topic.title} {...topic} view={view} />
          ))}
        </section>
      ))}
    </div>
  );
}
