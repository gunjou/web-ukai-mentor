export default function Checkbox({ label, ...props }) {
  return (
    <label className="inline-flex min-h-8 cursor-pointer items-center gap-2.5 text-sm has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60">
      <input type="checkbox" className="h-[18px] w-[18px] accent-accent" {...props} />
      {label}
    </label>
  );
}
