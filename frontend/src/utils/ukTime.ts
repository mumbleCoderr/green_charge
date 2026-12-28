// Calendar days are UK dates written as "2026-12-08"; times are ISO instants like the API sends.
const UK_TIME_ZONE = 'Europe/London'
const HOUR = 60 * 60 * 1000
export const HALF_HOUR = HOUR / 2

export function ukDate(instant: string | number) {
  return new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: UK_TIME_ZONE })
    .format(new Date(instant))
}

export function ukHour(instant: string | number) {
  return Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: UK_TIME_ZONE }).format(new Date(instant)))
}

export function addDays(date: string, days: number) {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10)
}

// UK midnight is 00:00 UTC in winter and 23:00 UTC the day before in summer.
export function ukMidnight(date: string) {
  const utcMidnight = Date.parse(`${date}T00:00:00Z`)
  return utcMidnight - ukHour(utcMidnight) * HOUR
}

// Every half-hour start time of a UK day: 48 usually, 46 or 50 when the clocks change.
export function daySlots(date: string) {
  const slots: string[] = []
  const end = ukMidnight(addDays(date, 1))
  for (let time = ukMidnight(date); time < end; time += HALF_HOUR) slots.push(new Date(time).toISOString())
  return slots
}

// Midday of a UK day, a safe instant for formatting the day's name.
export function middayOf(date: string) {
  return new Date(ukMidnight(date) + 12 * HOUR).toISOString()
}

export function addHours(instant: string, hours: number) {
  return new Date(Date.parse(instant) + hours * HOUR).toISOString()
}
