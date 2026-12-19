// Satu aksi check-in dikirim per kelas berurutan, jadi jamnya bisa selisih sedikit
const SAME_ACTION_MS = 5 * 60 * 1000;

function isSameAction(a, b) {
  if (!a.at || !b.at) return a.at === b.at;
  return (
    Boolean(a.url) === Boolean(b.url) &&
    Math.abs(new Date(a.at) - new Date(b.at)) <= SAME_ACTION_MS
  );
}

/*
 * Kelas dengan catatan yang sama digabung supaya fotonya tidak berulang:
 * [{ classNames, checkIn: { at, url }, checkOut: { at, url } }], null = tidak ada.
 */
export function groupProofs(records) {
  return records.reduce((groups, record) => {
    const checkIn = {
      at: record.check_in_at ?? null,
      url: record.evidence_checkin_url ?? null,
    };
    const checkOut = {
      at: record.check_out_at ?? null,
      url: record.evidence_checkout_url ?? null,
    };
    const same = groups.find(
      (group) =>
        isSameAction(group.checkIn, checkIn) && isSameAction(group.checkOut, checkOut)
    );

    if (same) same.classNames.push(record.className);
    else groups.push({ classNames: [record.className], checkIn, checkOut });
    return groups;
  }, []);
}
