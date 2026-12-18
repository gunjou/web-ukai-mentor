import { useId, useRef } from "react";

import { cn } from "../../utils/cn";

const STEPS = { ArrowRight: 1, ArrowLeft: -1 };

// Hanya untuk berpindah isi yang berbeda; children = isi tab aktif.
export default function Tabs({ label, tabs, value, onChange, listClassName, children }) {
  const id = useId();
  const listRef = useRef(null);

  function handleKeyDown(event) {
    const step = STEPS[event.key];
    if (!step) return;

    event.preventDefault();
    const current = tabs.findIndex((tab) => tab.value === value);
    const next = (current + step + tabs.length) % tabs.length;

    onChange(tabs[next].value);
    listRef.current.children[next].focus();
  }

  return (
    <div>
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        onKeyDown={handleKeyDown}
        className={cn("flex gap-6 overflow-x-auto border-b border-line", listClassName)}
      >
        {tabs.map((tab) => {
          const active = tab.value === value;

          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              id={`${id}-${tab.value}`}
              aria-selected={active}
              aria-controls={`${id}-panel`}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(tab.value)}
              className={cn(
                "h-11 shrink-0 border-b-[3px] text-sm focus-visible:!outline-offset-[-2px]",
                active
                  ? "border-accent font-bold text-fg"
                  : "border-transparent font-medium text-fg-muted hover:text-fg"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-${value}`}
        className="pt-4"
      >
        {children}
      </div>
    </div>
  );
}
