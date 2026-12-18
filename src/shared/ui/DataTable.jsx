import { CaretDownIcon, CaretUpDownIcon, CaretUpIcon } from "@phosphor-icons/react";

import { cn } from "../lib/cn";

const ARIA_SORT = { asc: "ascending", desc: "descending" };

function SortButton({ column, direction, onSort }) {
  const Icon = { asc: CaretUpIcon, desc: CaretDownIcon }[direction] ?? CaretUpDownIcon;

  return (
    <button
      type="button"
      onClick={() => onSort(column.key)}
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap font-bold uppercase tracking-wide hover:text-fg",
        direction && "text-fg"
      )}
    >
      {column.header}
      <Icon size={14} aria-hidden="true" />
    </button>
  );
}

/*
 * columns: [{ key, header, align?: "right", render?: (row) => node, sortable? }]
 * Kolom sortable bisa diurutkan dari judulnya bila onSort dikirim.
 * sort: { key, direction: "asc" | "desc" } | null. Pemanggil yang mengurutkan rows.
 * Di bawah 1024px tiap baris menjadi kartu. Role ditulis eksplisit karena
 * display selain table menghapus makna tabel bagi pembaca layar.
 */
export default function DataTable({ label, columns, rows, rowKey, sort, onSort }) {
  return (
    <table
      role="table"
      aria-label={label}
      className="block w-full text-sm lg:table"
    >
      <thead className="hidden lg:table-header-group">
        <tr role="row">
          {columns.map((column) => (
            <th
              key={column.key}
              role="columnheader"
              scope="col"
              aria-sort={sort?.key === column.key ? ARIA_SORT[sort.direction] : undefined}
              className={cn(
                "border-b border-line px-4 py-3 text-[11.5px] font-bold uppercase tracking-wide text-fg-subtle",
                column.align === "right" ? "text-right" : "text-left"
              )}
            >
              {onSort && column.sortable ? (
                <SortButton
                  column={column}
                  direction={sort?.key === column.key ? sort.direction : null}
                  onSort={onSort}
                />
              ) : (
                column.header
              )}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="grid gap-3 md:grid-cols-2 lg:table-row-group">
        {rows.map((row) => (
          <tr
            key={row[rowKey]}
            role="row"
            className="block rounded-2xl border border-line px-4 py-2 hover:bg-surface lg:table-row lg:border-0"
          >
            {columns.map((column) => (
              <td
                key={column.key}
                role="cell"
                className={cn(
                  "flex min-h-10 items-center justify-between gap-4 text-right lg:table-cell lg:border-b lg:border-line lg:px-4 lg:py-3",
                  column.align === "right"
                    ? "tabular-nums lg:text-right"
                    : "lg:text-left"
                )}
              >
                <span
                  aria-hidden="true"
                  className="shrink-0 text-[13px] text-fg-subtle lg:hidden"
                >
                  {column.header}
                </span>
                {column.render ? column.render(row) : row[column.key] ?? "-"}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
