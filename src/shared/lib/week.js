const DAY_MS = 24 * 60 * 60 * 1000;

// Tanggal di sini selalu tengah malam UTC, jadi tidak bergeser oleh zona waktu perangkat.
export function formatDate(date, options) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    ...options,
  }).format(date);
}

// Senin–Minggu menurut WIB; offset -1 = minggu lalu, 1 = minggu depan.
export function getWeek(now, offset = 0) {
  // en-CA menghasilkan YYYY-MM-DD, dibaca sebagai tengah malam UTC
  const today = new Date(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(now)
  );
  const daysSinceMonday = (today.getUTCDay() + 6) % 7;

  return Array.from({ length: 7 }, (_, index) => {
    const distance = index - daysSinceMonday + offset * 7;
    const date = new Date(today.getTime() + distance * DAY_MS);

    return {
      date,
      key: date.toISOString().slice(0, 10),
      isToday: distance === 0,
    };
  });
}
