const UK_TIME_ZONE = 'Europe/London'

export function formatPercentage(value: number) {
  return `${value.toFixed(1)}%`
}

// Dates without time ("2026-12-08") are parsed as UTC midnight, so they are formatted in UTC to keep the same day.
export function formatShortDate(date: string) {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
    .format(new Date(date))
}

// 12-hour clock without ":00" for full hours, e.g. "1 pm" or "1:30 pm".
export function formatUkTime(instant: string) {
  const date = new Date(instant)
  const isFullHour = date.getUTCMinutes() === 0
  return new Intl.DateTimeFormat('en-GB', {
    hour: 'numeric',
    minute: isFullHour ? undefined : '2-digit',
    hour12: true,
    timeZone: UK_TIME_ZONE,
  }).format(date)
}
