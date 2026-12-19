import { cn } from "../lib/cn";

export function getInitials(name) {
  const words = name.trim().split(/\s+/);
  const letters =
    words.length > 1 ? words[0][0] + words.at(-1)[0] : words[0].slice(0, 2);

  return letters.toUpperCase();
}

// Hiasan di sebelah nama, jadi tidak dibacakan pembaca layar.
export default function Avatar({ name, onBrand = false }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid h-12 w-12 shrink-0 place-items-center rounded-full text-base font-bold",
        onBrand ? "bg-white text-brand" : "bg-brand text-white"
      )}
    >
      {getInitials(name)}
    </span>
  );
}
