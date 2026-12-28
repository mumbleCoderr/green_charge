const UK_TIME_ZONE = 'Europe/London'

export function formatPercentage(value: number) {
  return `${value.toFixed(1)}%`
}

// Dates without time ("2026-12-08") are parsed as UTC midnight, so they are formatted in UTC to keep the same day.
export function formatShortDate(date: string) {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
    .format(new Date(date))
}

const UK_DAY_FORMATS: Record<'date' | 'weekday' | 'short', Intl.DateTimeFormatOptions> = {
  date: { weekday: 'long', day: 'numeric', month: 'short' },
  weekday: { weekday: 'long' },
  short: { weekday: 'short' },
}

// Day of an instant in UK local time: "Thursday 10 Dec", "Thursday" or "Thu".
export function formatUkDay(instant: string, format: keyof typeof UK_DAY_FORMATS = 'date') {
  return new Intl.DateTimeFormat('en-GB', { ...UK_DAY_FORMATS[format], timeZone: UK_TIME_ZONE }).format(new Date(instant))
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
