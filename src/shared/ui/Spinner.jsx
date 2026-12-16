import { CircleNotchIcon } from "@phosphor-icons/react";

export default function Spinner({ size = 16 }) {
  return <CircleNotchIcon size={size} aria-hidden="true" className="animate-spin" />;
}
