// Jam WIB saat ini sebagai Date lokal (komponen tanggal & jam = waktu Jakarta)
export function getWibNow() {
  const values = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date())
      .map(({ type, value }) => [type, Number(value)])
  );
  return new Date(values.year, values.month - 1, values.day, values.hour, values.minute, values.second);
}
