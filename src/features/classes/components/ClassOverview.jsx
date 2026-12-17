import { useMemo } from "react";

import Alert from "../../../shared/ui/Alert";
import Button from "../../../shared/ui/Button";
import EmptyState from "../../../shared/ui/EmptyState";
import Pagination from "../../../shared/ui/Pagination";
import SearchInput from "../../../shared/ui/SearchInput";
import Segmented from "../../../shared/ui/Segmented";
import useClassSummaries from "../hooks/useClassSummaries";
import { getSections } from "../utils/classes";
import ClassTile from "./ClassTile";
import HomeroomCard from "./HomeroomCard";

const TYPES = [
  { value: "class", label: "Kelas" },
  { value: "group", label: "Kelompok" },
  { value: "booster", label: "Booster" },
];
const EMPTY = {
  class: ["Belum ada kelas", "Kelas yang Anda ampu akan tampil di sini."],
  group: ["Belum ada kelompok", "Kelompok yang punya jadwal dengan Anda akan tampil di sini."],
  booster: ["Belum ada booster", "Booster yang aktif akan tampil di sini."],
};

// view: { type, search, pages: { [bagian]: nomor halaman } }, disimpan halaman supaya
// tidak hilang saat kembali dari rincian kelas.
export default function ClassOverview({ classes, sessions, view, onViewChange }) {
  const sections = useMemo(() => getSections(classes, view), [classes, view]);
  const visible = useMemo(
    () => sections.flatMap((section) => section.items),
    [sections]
  );
  const { summaries, hasError, retry } = useClassSummaries(visible);
  const [title, description] = view.search.trim()
    ? ["Tidak ada yang cocok", "Coba nama lain, atau cari di tab lain."]
    : EMPTY[view.type];

  const pagination = ({ key, page, pageSize, total }) =>
    total > pageSize && (
      <Pagination
        page={page}
        pageSize={pageSize}
        total={total}
        onChange={(next) =>
          onViewChange({ ...view, pages: { ...view.pages, [key]: next } })
        }
      />
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4 sm:flex-row sm:items-center">
        <SearchInput
          label="Cari nama atau batch"
          className="sm:w-80"
          value={view.search}
          onChange={(event) =>
            onViewChange({ ...view, search: event.target.value, pages: {} })
          }
        />
        <Segmented
          label="Jenis"
          options={TYPES}
          value={view.type}
          onChange={(type) => onViewChange({ ...view, type, pages: {} })}
        />
      </div>

      {hasError && (
        <Alert
          action={
            <Button variant="secondary" size="sm" onClick={retry}>
              Coba Lagi
            </Button>
          }
        >
          Sebagian ringkasan gagal dimuat.
        </Alert>
      )}
      {sections.length === 0 && (
        <div className="rounded-2xl border border-line bg-card">
          <EmptyState title={title} description={description} />
        </div>
      )}

      {sections.map((section) =>
        section.key === "homeroom" ? (
          <section key={section.key} aria-label={section.title} className="space-y-4">
            {section.items.map((item) => (
              <HomeroomCard key={item.id} item={item} summary={summaries[item.id]} />
            ))}
            {pagination(section)}
          </section>
        ) : (
          <section
            key={section.key}
            aria-label={section.title}
            className="flex flex-col gap-4 rounded-2xl border border-line bg-card p-5 md:p-6"
          >
            {/* Kelompok & booster sudah disebut tabnya */}
            <h2 className={section.key === "taught" ? "text-base font-bold" : "sr-only"}>
              {section.title}
            </h2>
            <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {section.items.map((item) => (
                <ClassTile
                  key={item.id}
                  item={item}
                  summary={summaries[item.id]}
                  sessions={sessions}
                />
              ))}
            </ul>
            {pagination(section)}
          </section>
        )
      )}
    </div>
  );
}
