// Satu lembar berisi baris contoh: aturan pakai di kiri, komponen hidup di kanan.
export function Sheet({ children }) {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-card">
      {children}
    </div>
  );
}

export function Specimen({ name, rule, children }) {
  return (
    <section className="grid gap-5 p-5 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10 lg:p-8">
      <div>
        <h2 className="text-base font-bold">{name}</h2>
        <p className="mt-1 text-[13px] text-fg-subtle">{rule}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
