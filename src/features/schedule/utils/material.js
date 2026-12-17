import { formatDate } from "../../../shared/lib/week";

// Format judul sama dengan materi dari admin: "17 Des 26_nama-mentor_topik"
export function getDefaultTitle(session, mentorName) {
  const date = formatDate(new Date(session.tanggal_efektif), {
    day: "2-digit",
    month: "short",
    year: "2-digit",
  });
  return [date, mentorName, session.topik || "Materi Offline"]
    .filter(Boolean)
    .join("_");
}

export function isWebLink(url) {
  return /^https?:\/\//.test(url ?? "");
}
