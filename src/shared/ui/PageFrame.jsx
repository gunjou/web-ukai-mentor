import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ListIcon, XIcon } from "@phosphor-icons/react";

import { ReactComponent as Logo } from "../../assets/logo-syndrome.svg";
import { cn } from "../../utils/cn";
import useMediaQuery from "../hooks/useMediaQuery";
import { HeroSlotContext } from "./PageHero";

function Brand() {
  return (
    <div className="flex min-w-0 items-center gap-2.5 text-white">
      <Logo aria-hidden="true" className="h-9 w-9 shrink-0 text-accent" />
      <p className="min-w-0 truncate text-sm font-bold leading-tight">
        Syndrome Ukai
        <span className="block text-[13px] font-medium text-brand-fg">
          Mentor
        </span>
      </p>
    </div>
  );
}

function Navigation({ items, footer, onNavigate }) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden px-4 pb-5 pt-6">
      <Logo
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -right-16 h-64 w-64 text-white opacity-[.07]"
      />
      <div className="px-2">
        <Brand />
      </div>
      <nav
        aria-label="Menu utama"
        className="relative mt-8 min-h-0 flex-1 space-y-1 overflow-y-auto"
      >
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex h-11 items-center gap-3 rounded-full px-4 text-sm focus-visible:!outline-offset-[-2px]",
                isActive
                  ? "bg-accent font-bold text-ink"
                  : "font-medium text-brand-fg hover:bg-white/10 hover:text-white"
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={20}
                  weight={isActive ? "fill" : "bold"}
                  aria-hidden="true"
                />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      {footer && <div className="relative pt-4">{footer}</div>}
    </div>
  );
}

/*
 * Bingkai brand: sidebar + hero + area kerja.
 * items: [{ to, label, icon }]. tools: tombol di kanan atas (notifikasi, tema, akun).
 * Judul diisi halaman lewat <PageHero>; kartu pertama di children menimpa hero 48px.
 */
export default function PageFrame({ items, navFooter, tools, children }) {
  const { pathname } = useLocation();
  // tools dirender sekali saja: di hero (desktop) atau di bar atas
  const isDesktop = useMediaQuery("(min-width: 1280px)");
  const [heroSlot, setHeroSlot] = useState(null);
  const scrollRef = useRef(null);
  const drawerRef = useRef(null);

  useEffect(() => {
    scrollRef.current.scrollTop = 0;
  }, [pathname]);

  const closeDrawer = () => drawerRef.current.close();

  return (
    <div className="theme-ukai flex h-dvh bg-brand text-fg">
      <aside className="hidden w-[252px] shrink-0 xl:block">
        <Navigation items={items} footer={navFooter} />
      </aside>

      <dialog
        ref={drawerRef}
        aria-label="Menu"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDrawer();
        }}
        className="m-0 h-dvh max-h-none w-[280px] max-w-[85vw] bg-brand p-0 backdrop:bg-black/50"
      >
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={closeDrawer}
          className="absolute right-3 top-6 z-10 grid h-10 w-10 place-items-center rounded-full text-white hover:bg-white/10"
        >
          <XIcon size={20} aria-hidden="true" />
        </button>
        <Navigation items={items} footer={navFooter} onNavigate={closeDrawer} />
      </dialog>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between px-5 xl:hidden">
          <Brand />
          <div className="-mr-2 flex shrink-0 items-center gap-1.5">
            {!isDesktop && tools}
            <button
              type="button"
              aria-label="Buka menu"
              onClick={() => drawerRef.current.showModal()}
              className="grid h-10 w-10 place-items-center rounded-full text-white hover:bg-white/10"
            >
              <ListIcon size={22} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto"
        >
          <header className="flex shrink-0 items-center gap-6 px-5 pb-[72px] pt-4 text-white lg:px-8 xl:pt-7">
            <div ref={setHeroSlot} className="min-w-0 flex-1" />
            {isDesktop && tools && (
              <div className="relative z-20 flex shrink-0 items-center gap-2">
                {tools}
              </div>
            )}
          </header>
          {/* isolate: lapisan di dalam isi tidak menutupi panel notifikasi & akun */}
          <main className="isolate flex-1 rounded-tl-[28px] bg-surface px-4 pb-8 lg:rounded-tl-[36px] lg:px-8">
            <div className="relative -mt-12">
              <HeroSlotContext.Provider value={heroSlot}>
                {children}
              </HeroSlotContext.Provider>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
