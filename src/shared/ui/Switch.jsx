export default function Switch({ label, ...props }) {
  return (
    <label className="relative inline-flex min-h-8 cursor-pointer items-center gap-2.5 text-sm has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60">
      <input type="checkbox" role="switch" className="peer sr-only" {...props} />
      <span
        aria-hidden="true"
        className="h-6 w-10 rounded-full border border-fg-subtle bg-surface p-[3px] transition-colors after:block after:h-4 after:w-4 after:rounded-full after:bg-fg-subtle after:transition-transform peer-checked:border-accent peer-checked:bg-accent peer-checked:after:translate-x-4 peer-checked:after:bg-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)]"
      />
      {label}
    </label>
  );
}
