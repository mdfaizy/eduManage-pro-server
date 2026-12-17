// The existing payment summary uses Indian Standard Time for its reporting day.
// Use UTC calendar arithmetic on the shifted date so host timezone and year
// rollover do not change the day, Sunday week start, or month boundaries.
export function collectionDates(now: Date) {
  const offset = 330 * 60_000;
  const local = new Date(now.getTime() + offset);
  const y = local.getUTCFullYear(),
    m = local.getUTCMonth(),
    d = local.getUTCDate();
  const midnight = (month: number, day: number) => Date.UTC(y, month, day) - offset;
  return {
    todayStart: new Date(midnight(m, d)),
    todayEnd: new Date(midnight(m, d + 1) - 1),
    weekStart: new Date(midnight(m, d - local.getUTCDay())),
    monthStart: new Date(midnight(m, 1)),
    monthEnd: new Date(midnight(m + 1, 1) - 1),
  };
}
