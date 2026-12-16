import PageHero from "../../shared/ui/PageHero";

/*
 * Jembatan halaman lama ke hero baru: judul pindah ke hero dan tombol lamanya
 * disamakan bentuknya. Dihapus bersama halaman lama terakhir.
 */
export default function AppPageHeader({ title, action }) {
  return (
    <PageHero
      title={title}
      action={
        action && (
          <div className="flex flex-wrap gap-2 [&_.bg-primary-500]:bg-accent [&_.bg-primary-500]:text-ink [&_button]:h-10 [&_button]:!w-auto [&_button]:!flex-none [&_button]:rounded-full [&_button]:bg-card [&_button]:font-semibold [&_button]:text-fg">
            {action}
          </div>
        )
      }
    />
  );
}
