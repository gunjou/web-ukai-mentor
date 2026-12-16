import { cn } from "../../utils/cn";

/*
 * columns: [{ key, header, align?: "right", render?: (row) => node }]
 * Di bawah 1024px tiap baris menjadi kartu. Role ditulis eksplisit karena
 * display selain table menghapus makna tabel bagi pembaca layar.
 */
export default function DataTable({ label, columns, rows, rowKey }) {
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
              className={cn(
                "border-b border-line px-4 py-3 text-[11.5px] font-bold uppercase tracking-wide text-fg-subtle",
                column.align === "right" ? "text-right" : "text-left"
              )}
            >
              {column.header}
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
