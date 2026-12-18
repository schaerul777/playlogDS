import type { DateValue } from "reka-ui"
import { CalendarDate } from "@internationalized/date"
import { computed } from "vue"
import type { Ref } from "vue"

// Playlog: the pickers take and give plain JavaScript `Date`s (as the React ones do); the Calendar inside speaks DateValue.
export type DateRange = { from?: Date; to?: Date }
export type DateRangePreset = { label: string; range: () => DateRange }

export function toCalendarDate(date: Date): CalendarDate {
  return new CalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate())
}
export function fromCalendarDate(value: DateValue): Date {
  return new Date(value.year, value.month - 1, value.day)
}

/** `19 Nov 2026` with Intl.DateTimeFormat (en-GB by default), or the caller's own format. */
export function useDateFormat(locale: Ref<string | undefined>, formatDate: Ref<((date: Date) => string) | undefined>) {
  return computed(() => {
    if (formatDate.value) return formatDate.value
    const f = new Intl.DateTimeFormat(locale.value ?? "en-GB", { day: "numeric", month: "short", year: "numeric" })
    return (date: Date) => f.format(date)
  })
}

export type DateMatcher = Date[] | ((date: Date) => boolean)
export function matchesDate(matcher: DateMatcher | undefined, date: Date) {
  if (!matcher) return false
  if (typeof matcher === "function") return matcher(date)
  return matcher.some((d) => d.getFullYear() === date.getFullYear() && d.getMonth() === date.getMonth() && d.getDate() === date.getDate())
}

/** Today, Last 7 days, Last 30 days and This month, in local time. Pass your own array to `presets` to change them. */
export function getDefaultDateRangePresets(today: Date = new Date()): DateRangePreset[] {
  const day = (offset: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset)
  return [
    { label: "Today", range: () => ({ from: day(0), to: day(0) }) },
    { label: "Last 7 days", range: () => ({ from: day(-6), to: day(0) }) },
    { label: "Last 30 days", range: () => ({ from: day(-29), to: day(0) }) },
    {
      label: "This month",
      range: () => ({
        from: new Date(today.getFullYear(), today.getMonth(), 1),
        to: new Date(today.getFullYear(), today.getMonth() + 1, 0),
      }),
    },
  ]
}


// Playlog: Lynx import. Minute-granular shortcuts for the DateTime Range Picker; they end at `now`.
export function getDefaultDateTimeRangePresets(now: Date = new Date()): DateRangePreset[] {
  const ago = (minutes: number) => () => ({ from: new Date(now.getTime() - minutes * 60_000), to: new Date(now) })
  return [
    { label: "Last 30 minutes", range: ago(30) },
    { label: "Last 1 hour", range: ago(60) },
    { label: "Last 6 hours", range: ago(6 * 60) },
    { label: "Last 12 hours", range: ago(12 * 60) },
    { label: "Last 24 hours", range: ago(24 * 60) },
    { label: "Last 7 days", range: ago(7 * 24 * 60) },
    { label: "Last 30 days", range: ago(30 * 24 * 60) },
  ]
}

/** `apply` keeps a draft and adds a Clear / Apply footer. `auto` (default) picks and closes. */
export type CommitMode = "auto" | "apply"

const pad = (n: number) => String(n).padStart(2, "0")

/** `2026/11/19`, or `2026/11/19 14:30` with time; empty for no date. */
export function formatInput(date: Date | undefined, withTime: boolean) {
  if (!date) return ""
  const day = `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())}`
  return withTime ? `${day} ${pad(date.getHours())}:${pad(date.getMinutes())}` : day
}

/** "2026/11/19" or "2026/11/19 14:30" to a Date, or null when it is not a real date. */
export function parseInput(text: string, withTime: boolean): Date | null {
  const m = (withTime ? /^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2})$/ : /^(\d{4})\/(\d{2})\/(\d{2})$/).exec(text.trim())
  if (!m) return null
  const [y, mo, d, h = 0, mi = 0] = m.slice(1).map(Number)
  const date = new Date(y, mo - 1, d, h, mi)
  const real = date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d && h < 24 && mi < 60
  return real ? date : null
}

/** The day `day` with the clock of `clock` (or the fallback hour and minute). */
export function withClock(day: Date, clock: Date | undefined, fallbackH: number, fallbackM: number) {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), clock?.getHours() ?? fallbackH, clock?.getMinutes() ?? fallbackM)
}

/** Props shared by the range pickers (Date Range and Date Time Range). */
export type RangePickerProps = {
  modelValue?: DateRange
  defaultValue?: DateRange
  id?: string
  placeholder?: string
  /** BCP 47 tag, for example `id-ID`. */
  locale?: string
  formatDate?: (date: Date) => string
  minDate?: Date
  maxDate?: Date
  disabledDates?: DateMatcher
  disabled?: boolean
  invalid?: boolean
  clearable?: boolean
  size?: "default" | "sm"
  class?: string
  calendarProps?: Record<string, unknown>
  /** Optional shortcuts in a column on the left, for example `getDefaultDateRangePresets()`. */
  presets?: DateRangePreset[]
}
