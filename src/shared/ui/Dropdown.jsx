import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react";

import { cn } from "../../utils/cn";

const GAP = 6;
const MARGIN = 16;
const MAX_HEIGHT = 320;
const TYPING_PAUSE = 600;

// Di bawah tombol; pindah ke atas bila ruang di bawah sempit
function getPosition(trigger) {
  const rect = trigger.getBoundingClientRect();
  const below = window.innerHeight - rect.bottom - GAP - MARGIN;
  const above = rect.top - GAP - MARGIN;
  const upward = below < 200 && above > below;
  const alignRight = rect.left > window.innerWidth / 2;

  return {
    minWidth: rect.width,
    maxWidth: (alignRight ? rect.right : window.innerWidth - rect.left) - MARGIN,
    maxHeight: Math.min(MAX_HEIGHT, upward ? above : below),
    ...(upward
      ? { bottom: window.innerHeight - rect.top + GAP }
      : { top: rect.bottom + GAP }),
    ...(alignRight
      ? { right: window.innerWidth - rect.right }
      : { left: rect.left }),
  };
}

/*
 * Dasar semua pilihan, pengganti <select>. Di halaman pakai FilterSelect (toolbar)
 * atau <Field as="select"> (form). options: [{ value, label }]. onChange(value).
 * Fokus tetap di tombol; pilihan yang disorot diumumkan lewat aria-activedescendant.
 */
export default function Dropdown({
  options,
  value,
  onChange,
  placeholder = "Pilih",
  className,
  ...props
}) {
  const listId = useId();
  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const typed = useRef({ text: "", at: 0 });
  // null = tertutup
  const [position, setPosition] = useState(null);
  const [active, setActive] = useState(0);
  const open = position !== null;
  const selectedIndex = options.findIndex((option) => option.value === value);

  // Lapisan teratas bawaan browser, supaya tidak terpotong kartu atau modal
  useLayoutEffect(() => {
    if (open) listRef.current.showPopover?.();
  }, [open]);

  useEffect(() => {
    if (open) {
      listRef.current.children[active]?.scrollIntoView?.({ block: "nearest" });
    }
  }, [open, active]);

  useEffect(() => {
    if (!open) return undefined;

    const close = () => setPosition(null);
    function closeOutside(event) {
      if (
        !listRef.current.contains(event.target) &&
        !triggerRef.current.contains(event.target)
      ) {
        close();
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("scroll", closeOutside, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("scroll", closeOutside, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  function openList(index = Math.max(selectedIndex, 0)) {
    setActive(index);
    setPosition(getPosition(triggerRef.current));
  }

  function choose(index) {
    setPosition(null);
    if (options[index] && options[index].value !== value) {
      onChange(options[index].value);
    }
  }

  // Ketik awal nama untuk melompat, seperti <select>
  function findTyped(key, time) {
    const continued = time - typed.current.at < TYPING_PAUSE;
    const text = (continued ? typed.current.text : "") + key.toLowerCase();
    typed.current = { text, at: time };
    return options.findIndex((option) =>
      option.label.toLowerCase().startsWith(text)
    );
  }

  function handleKeyDown(event) {
    const { key } = event;
    const last = options.length - 1;
    const isTyping = typed.current.text && event.timeStamp - typed.current.at < TYPING_PAUSE;

    if (key === "Tab") {
      setPosition(null);
      return;
    }
    if (key === "Escape") {
      if (!open) return;
      // Jangan sampai modal di belakangnya ikut tertutup
      event.preventDefault();
      event.stopPropagation();
      setPosition(null);
      return;
    }
    if (key === "Enter" || (key === " " && !isTyping)) {
      event.preventDefault();
      if (open) choose(active);
      else openList();
      return;
    }

    const moves = {
      ArrowDown: Math.min(active + 1, last),
      ArrowUp: Math.max(active - 1, 0),
      Home: 0,
      End: last,
    };
    if (key in moves) {
      event.preventDefault();
      if (open) setActive(moves[key]);
      else openList();
      return;
    }

    if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      const index = findTyped(key, event.timeStamp);
      if (index < 0) return;
      if (open) setActive(index);
      else openList(index);
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => (open ? setPosition(null) : openList())}
        onKeyDown={handleKeyDown}
        className={cn(
          "flex h-10 items-center justify-between gap-2 border text-left text-fg disabled:cursor-not-allowed disabled:bg-surface disabled:text-fg-subtle",
          className
        )}
        {...props}
      >
        <span className={cn("truncate", selectedIndex < 0 && "text-fg-subtle")}>
          {options[selectedIndex]?.label ?? placeholder}
        </span>
        <CaretDownIcon
          size={16}
          aria-hidden="true"
          className={cn(
            "shrink-0 text-fg-subtle transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          popover="manual"
          aria-label={props["aria-label"]}
          style={{ inset: "auto", ...position }}
          className="fixed z-[80] m-0 overflow-y-auto overscroll-contain rounded-2xl border border-line bg-card p-1.5 text-sm text-fg shadow-lg"
        >
          {options.map((option, index) => {
            const selected = index === selectedIndex;

            return (
              <li
                key={option.value}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={selected}
                onMouseDown={(event) => event.preventDefault()}
                onMouseMove={() => setActive(index)}
                onClick={() => choose(index)}
                className={cn(
                  "flex min-h-10 cursor-pointer items-center justify-between gap-4 rounded-[10px] px-3 py-2",
                  selected && "font-bold",
                  index === active && "bg-accent-50"
                )}
              >
                <span className="min-w-0 break-words">{option.label}</span>
                {selected && (
                  <CheckIcon
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 text-accent-dark"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
