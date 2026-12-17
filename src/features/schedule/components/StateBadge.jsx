import Badge from "../../../shared/ui/Badge";
import { getState } from "../utils/schedule";

const STATES = {
  done: ["success", "Terlaksana"],
  missed: ["warning", "Tidak terlaksana"],
  past: ["neutral", "Sudah lewat"],
};

export default function StateBadge({ session }) {
  const [tone, label] = STATES[getState(session)] ?? [];
  return label ? <Badge tone={tone}>{label}</Badge> : null;
}
