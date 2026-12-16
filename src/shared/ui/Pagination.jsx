import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";

import IconButton from "./IconButton";

export default function Pagination({ page, pageSize, total, onChange }) {
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);

  return (
    <nav
      aria-label="Halaman"
      className="flex items-center justify-between gap-4 text-[13px] text-fg-muted"
    >
      <p className="tabular-nums" aria-live="polite">
        <b className="text-fg">
          {first}–{last}
        </b>{" "}
        dari {total}
      </p>
      <div className="flex gap-2">
        <IconButton
          size="md"
          icon={CaretLeftIcon}
          label="Halaman sebelumnya"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        />
        <IconButton
          size="md"
          icon={CaretRightIcon}
          label="Halaman berikutnya"
          disabled={last >= total}
          onClick={() => onChange(page + 1)}
        />
      </div>
    </nav>
  );
}
