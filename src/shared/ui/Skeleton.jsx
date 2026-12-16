import { cn } from "../../utils/cn";

// Susun beberapa blok mengikuti bentuk isi yang dimuat.
export default function Skeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-lg bg-line", className)}
    />
  );
}
