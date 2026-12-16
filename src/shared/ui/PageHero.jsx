import { createContext, useContext } from "react";
import { createPortal } from "react-dom";

// Elemen hero milik PageFrame; null di luar bingkai.
export const HeroSlotContext = createContext(null);

// Ditulis di dalam halaman, tampil di hero PageFrame. title = nama menu.
export default function PageHero({ title, action }) {
  const slot = useContext(HeroSlotContext);

  if (!slot) return null;

  return createPortal(
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 sm:flex-nowrap">
      <h1 className="min-w-0 text-[22px] font-bold leading-tight md:text-[28px]">
        {title}
      </h1>
      {action && (
        <div className="flex max-w-full shrink-0 flex-wrap gap-2">{action}</div>
      )}
    </div>,
    slot
  );
}
