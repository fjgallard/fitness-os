/**
 * Formats a Date into a canonical `YYYY-MM-DD` local day key for the given IANA timezone.
 * Shared across Angular and NestJS so daily logs, streaks, and rollups agree on day boundaries.
 */
export function formatLocalDateKey(date: Date, timeZone: string): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  return formatter.format(date);
}
