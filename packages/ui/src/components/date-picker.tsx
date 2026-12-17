"use client"

import * as React from "react"
import type { DateRange, Locale, Matcher } from "react-day-picker"
import { cn } from "@workspace/ui/lib/utils" // Playlog: brand-aware merger

import { Button } from "@workspace/ui/components/button"
import { Calendar } from "@workspace/ui/components/calendar"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { useIsMobile } from "@workspace/ui/hooks/use-mobile"
import { Icon } from "@workspace/ui/icons/icon" // Playlog: brand icon set

// Playlog: COMPONENT-SPECS Date Picker and Date Range Picker. Compositions (shadcn has no registry item for them): an Input-look
// trigger, a Popover and the Calendar. The trigger is a button that looks like Input (not typeable); the value is written with
// Intl.DateTimeFormat ("19 Nov 2026"), so no date library is needed here. Popover at every width.
type CalendarProps = Omit<
  React.ComponentProps<typeof Calendar>,
  "mode" | "selected" | "onSelect" | "disabled" | "numberOfMonths"
>

type PickerCommon = {
  id?: string
  placeholder?: string
  /** react-day-picker locale, for example `id` from "react-day-picker/locale". Month and day names, and the value format. */
  locale?: Locale
  /** Overrides the default `19 Nov 2026` format. */
  formatDate?: (date: Date) => string
  minDate?: Date
  maxDate?: Date
  /** Any react-day-picker matcher for days that cannot be picked (booked dates, weekends). */
  disabledDates?: Matcher | Matcher[]
  /** Disables the whole field. */
  disabled?: boolean
  /** Invalid state: the border becomes `pl-danger-text`. Pair it with a FieldError and `aria-describedby`. */
  invalid?: boolean
  /** Adds a clear button while a value is set. */
  clearable?: boolean
  size?: "default" | "sm"
  className?: string
  "aria-label"?: string
  "aria-describedby"?: string
  calendarProps?: CalendarProps
}

function useFormat(locale: Locale | undefined, formatDate?: (date: Date) => string) {
  return React.useMemo(() => {
    if (formatDate) return formatDate
    const f = new Intl.DateTimeFormat(locale?.code ?? "en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    return (date: Date) => f.format(date)
  }, [locale, formatDate])
}

function limits(minDate?: Date, maxDate?: Date, disabledDates?: Matcher | Matcher[]) {
  const matchers: Matcher[] = []
  if (minDate) matchers.push({ before: minDate })
  if (maxDate) matchers.push({ after: maxDate })
  if (disabledDates) matchers.push(...(Array.isArray(disabledDates) ? disabledDates : [disabledDates]))
  return {
    disabled: matchers.length ? matchers : undefined,
    startMonth: minDate,
    endMonth: maxDate,
  }
}

function useControllable<T>(value: T | undefined, defaultValue: T | undefined, onChange?: (v: T | undefined) => void) {
  const [inner, setInner] = React.useState<T | undefined>(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? value : inner
  const set = React.useCallback(
    (next: T | undefined) => {
      if (!controlled) setInner(next)
      onChange?.(next)
    },
    [controlled, onChange]
  )
  return [current, set] as const
}

// The trigger: looks like Input (40 high, sm 32, card fill, 1px --input border, radius 4, 14/20), calendar icon at the end.
function DatePickerTrigger({
  label,
  placeholder,
  size = "default",
  invalid,
  clearable,
  onClear,
  className,
  ...props
}: React.ComponentProps<"button"> & {
  /** The formatted value, or undefined for the placeholder. */
  label?: string
  placeholder: string
  size?: "default" | "sm"
  invalid?: boolean
  clearable?: boolean
  onClear?: () => void
}) {
  return (
    <div className="relative w-full">
      <PopoverTrigger
        data-slot="date-picker-trigger"
        aria-invalid={invalid || undefined}
        className={cn(
          // Playlog: as Input: 40 (sm 32), card fill, 1px --input border, radius 4, padding 0 12, gap 8, 14/20 foreground.
          "flex w-full min-w-0 items-center gap-2 rounded-md border-(length:--pl-border-width) border-input bg-card px-3 text-left text-body-sm text-foreground transition-colors duration-(--pl-duration-fast) ease-out",
          size === "sm" ? "h-8" : "h-10",
          // Playlog: hover and open darken the border to ink; focus ring 2px, 2px offset.
          "hover:border-foreground aria-expanded:border-foreground data-popup-open:border-foreground outline-none focus-visible:outline-(length:--pl-focus-ring-width) focus-visible:outline-offset-(--pl-focus-ring-offset) focus-visible:outline-solid focus-visible:outline-ring",
          // Playlog: disabled 40%; invalid pl-danger-text (the ring stays --ring).
          "disabled:pointer-events-none disabled:opacity-(--pl-opacity-disabled) data-disabled:pointer-events-none data-disabled:opacity-(--pl-opacity-disabled) aria-invalid:border-danger-text",
          clearable && label && "pr-16",
          className
        )}
        {...props}
      >
        <span className={cn("min-w-0 flex-1 truncate", !label && "text-muted-foreground")}>
          {label ?? placeholder}
        </span>
        <Icon name="calendar" className="pointer-events-none size-4 shrink-0 text-muted-foreground" />
      </PopoverTrigger>
      {clearable && label ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label="Clear"
          className="absolute top-1/2 right-9 -translate-y-1/2"
          onClick={onClear}
        >
          <Icon name="close" />
        </Button>
      ) : null}
    </div>
  )
}

// Playlog: Lynx import. Apply mode: the picker keeps a draft and commits it with "Apply" in a footer (Clear on the left).
// `commit="auto"` (default) is the earlier behaviour: pick and it closes.
type CommitMode = "auto" | "apply"

const pad = (n: number) => String(n).padStart(2, "0")

function formatInput(date: Date | undefined, withTime: boolean) {
  if (!date) return ""
  const day = `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())}`
  return withTime ? `${day} ${pad(date.getHours())}:${pad(date.getMinutes())}` : day
}

// "2026/11/19" or "2026/11/19 14:30" -> Date, or null when it is not a real date.
function parseInput(text: string, withTime: boolean): Date | null {
  const m = (withTime ? /^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2})$/ : /^(\d{4})\/(\d{2})\/(\d{2})$/).exec(text.trim())
  if (!m) return null
  const [y, mo, d, h = 0, mi = 0] = m.slice(1).map(Number)
  const date = new Date(y, mo - 1, d, h, mi)
  const real =
    date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d && h < 24 && mi < 60
  return real ? date : null
}

function withClock(day: Date, clock: Date | undefined, fallbackH: number, fallbackM: number) {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), clock?.getHours() ?? fallbackH, clock?.getMinutes() ?? fallbackM)
}

// START / END text field: typeable, `YYYY/MM/DD` (`YYYY/MM/DD HH:mm` with time), calendar icon at the end.
function DateTextField({
  id,
  label,
  value,
  withTime,
  invalid,
  onValueChange,
}: {
  id: string
  label: string
  value: Date | undefined
  withTime: boolean
  invalid?: boolean
  onValueChange: (date: Date | undefined) => void
}) {
  const [text, setText] = React.useState(formatInput(value, withTime))
  // Re-sync from `value` while rendering (calendar pick, preset, Clear) unless the typed text already means the same date.
  const typed = parseInput(text, withTime)
  const same = value ? typed?.getTime() === value.getTime() : text === ""
  if (!same && !(value === undefined && text !== "" && typed === null)) setText(formatInput(value, withTime))
  const bad = invalid || (text !== "" && parseInput(text, withTime) === null)
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      {/* Playlog: eyebrow-uppercase (12/16, 600, 4%, uppercase), muted-foreground. */}
      <Label htmlFor={id} className="text-eyebrow font-semibold text-muted-foreground uppercase">
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          value={text}
          inputMode="numeric"
          autoComplete="off"
          placeholder={withTime ? "YYYY/MM/DD HH:mm" : "YYYY/MM/DD"}
          aria-invalid={bad || undefined}
          className="pr-9"
          onChange={(e) => {
            const next = e.target.value
            setText(next)
            if (next === "") onValueChange(undefined)
            else {
              const parsed = parseInput(next, withTime)
              if (parsed) onValueChange(parsed)
            }
          }}
        />
        <Icon name="calendar" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
      </div>
    </div>
  )
}

// Footer: 1px border above, padding 16, Clear (ghost) on the left, Apply (default) on the right.
function PickerFooter({
  canClear,
  canApply,
  onClear,
  onApply,
}: {
  canClear: boolean
  canApply: boolean
  onClear: () => void
  onApply: () => void
}) {
  return (
    <div
      data-slot="date-picker-footer"
      className="flex items-center justify-between border-t-(length:--pl-border-width) border-border p-4"
    >
      <Button type="button" variant="ghost" disabled={!canClear} onClick={onClear}>
        Clear
      </Button>
      <Button type="button" disabled={!canApply} onClick={onApply}>
        Apply
      </Button>
    </div>
  )
}

function DatePicker({
  value,
  defaultValue,
  onValueChange,
  commit = "auto",
  id,
  placeholder = "Select date",
  locale,
  formatDate,
  minDate,
  maxDate,
  disabledDates,
  disabled,
  invalid,
  clearable,
  size,
  className,
  calendarProps,
  ...aria
}: PickerCommon & {
  value?: Date
  defaultValue?: Date
  onValueChange?: (date: Date | undefined) => void
  /** `auto` closes on pick. `apply` keeps a draft and adds a Clear / Apply footer. */
  commit?: CommitMode
}) {
  const [date, setDate] = useControllable<Date>(value, defaultValue, onValueChange)
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState<Date | undefined>(date)
  const format = useFormat(locale, formatDate)
  const apply = commit === "apply"
  const shown = apply ? draft : date

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(date)
        setOpen(next)
      }}
    >
      <DatePickerTrigger
        id={id}
        label={date ? format(date) : undefined}
        placeholder={placeholder}
        size={size}
        invalid={invalid}
        clearable={clearable}
        onClear={() => setDate(undefined)}
        disabled={disabled}
        className={className}
        {...aria}
      />
      <PopoverContent className="flex w-auto flex-col gap-0 p-0" align="start">
        <Calendar
          mode="single"
          selected={shown}
          defaultMonth={shown}
          onSelect={(next) => {
            if (apply) {
              setDraft(next)
              return
            }
            setDate(next)
            if (next) setOpen(false)
          }}
          locale={locale}
          autoFocus
          {...limits(minDate, maxDate, disabledDates)}
          {...calendarProps}
        />
        {apply ? (
          <PickerFooter
            canClear={!!draft || !!date}
            canApply={!!draft}
            onClear={() => {
              setDraft(undefined)
              setDate(undefined)
            }}
            onApply={() => {
              setDate(draft)
              setOpen(false)
            }}
          />
        ) : null}
      </PopoverContent>
    </Popover>
  )
}

type DateRangePreset = { label: string; range: () => DateRange }

// Today, Last 7 days, Last 30 days and This month, in local time. Pass your own array to `presets` to change them.
function getDefaultDateRangePresets(today: Date = new Date()): DateRangePreset[] {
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
function getDefaultDateTimeRangePresets(now: Date = new Date()): DateRangePreset[] {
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

type RangePickerProps = PickerCommon & {
  value?: DateRange
  defaultValue?: DateRange
  onValueChange?: (range: DateRange | undefined) => void
  /** Optional shortcuts in a column on the left, for example `getDefaultDateRangePresets()`. */
  presets?: DateRangePreset[]
}

function RangePickerBase({
  withTime,
  commit,
  showInputs,
  value,
  defaultValue,
  onValueChange,
  id,
  placeholder,
  locale,
  formatDate,
  minDate,
  maxDate,
  disabledDates,
  disabled,
  invalid,
  clearable,
  size,
  className,
  calendarProps,
  presets,
  ...aria
}: RangePickerProps & { withTime: boolean; commit: CommitMode; showInputs: boolean }) {
  const [range, setRange] = useControllable<DateRange>(value, defaultValue, onValueChange)
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState<DateRange | undefined>(range)
  const uid = React.useId()
  const dayFormat = useFormat(locale, formatDate)
  const timeFormat = React.useMemo(
    () => new Intl.DateTimeFormat(locale?.code ?? "en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }),
    [locale]
  )
  const format = (d: Date) => (withTime && !formatDate ? `${dayFormat(d)}, ${timeFormat.format(d)}` : dayFormat(d))
  const isMobile = useIsMobile()
  const apply = commit === "apply"
  const shown = apply ? draft : range
  const label = range?.from
    ? range.to
      ? `${format(range.from)} – ${format(range.to)}`
      : format(range.from)
    : undefined
  const reversed = !!(draft?.from && draft?.to && draft.from.getTime() > draft.to.getTime())
  const canApply = !!(draft?.from && draft?.to) && !reversed

  const update = (next: DateRange | undefined) => {
    if (apply) setDraft(next)
    else setRange(next)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(range)
        setOpen(next)
      }}
    >
      <DatePickerTrigger
        id={id}
        label={label}
        placeholder={placeholder ?? "Select dates"}
        size={size}
        invalid={invalid}
        clearable={clearable}
        onClear={() => setRange(undefined)}
        disabled={disabled}
        className={className}
        {...aria}
      />
      <PopoverContent className="flex w-auto flex-col gap-0 p-0" align="start">
        <div className="flex flex-row">
          {presets?.length ? (
            // Playlog: presets in a column on the left, ghost sm Buttons, a 1px border between them and the calendar.
            <div
              data-slot="date-range-presets"
              className="flex w-40 shrink-0 flex-col gap-1 border-r-(length:--pl-border-width) border-border p-2 max-md:hidden"
            >
              {presets.map((preset) => (
                <Button
                  key={preset.label}
                  variant="ghost"
                  size="sm"
                  className="justify-start"
                  onClick={() => {
                    update(preset.range())
                    if (!apply) setOpen(false)
                  }}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          ) : null}
          <Calendar
            mode="range"
            selected={shown}
            defaultMonth={shown?.from}
            numberOfMonths={isMobile ? 1 : 2}
            onSelect={(next) => {
              // Playlog: with time, a picked day keeps the clock already typed (start 00:00, end 23:59 by default).
              const timed =
                withTime && next
                  ? {
                      from: next.from && withClock(next.from, shown?.from, 0, 0),
                      to: next.to && withClock(next.to, shown?.to, 23, 59),
                    }
                  : next
              update(timed)
              if (!apply && next?.from && next?.to) setOpen(false)
            }}
            locale={locale}
            autoFocus
            {...limits(minDate, maxDate, disabledDates)}
            {...calendarProps}
          />
        </div>
        {showInputs ? (
          // Playlog: START and END fields on the muted ground, 16 padding and gap, a 1px border above.
          <div
            data-slot="date-range-inputs"
            className="flex gap-4 border-t-(length:--pl-border-width) border-border bg-muted p-4"
          >
            <DateTextField
              id={`${uid}-start`}
              label="Start"
              value={shown?.from}
              withTime={withTime}
              onValueChange={(from) => update({ from, to: shown?.to })}
            />
            <DateTextField
              id={`${uid}-end`}
              label="End"
              value={shown?.to}
              withTime={withTime}
              invalid={reversed}
              onValueChange={(to) => update({ from: shown?.from, to })}
            />
          </div>
        ) : null}
        {apply ? (
          <PickerFooter
            canClear={!!draft?.from || !!range?.from}
            canApply={canApply}
            onClear={() => {
              setDraft(undefined)
              setRange(undefined)
            }}
            onApply={() => {
              setRange(draft)
              setOpen(false)
            }}
          />
        ) : null}
      </PopoverContent>
    </Popover>
  )
}

function DateRangePicker({
  commit = "auto",
  showInputs = false,
  ...props
}: RangePickerProps & {
  /** `auto` closes once both ends are picked. `apply` keeps a draft and adds a Clear / Apply footer. */
  commit?: CommitMode
  /** Adds typeable START and END fields (`YYYY/MM/DD`) under the calendar. */
  showInputs?: boolean
}) {
  return <RangePickerBase withTime={false} commit={commit} showInputs={showInputs} {...props} />
}

// Playlog: Lynx import. Range with a time of day: START / END fields `YYYY/MM/DD HH:mm`, always Clear / Apply.
function DateTimeRangePicker({ placeholder = "Select range", ...props }: RangePickerProps) {
  return <RangePickerBase withTime commit="apply" showInputs placeholder={placeholder} {...props} />
}

export {
  DatePicker,
  DateRangePicker,
  DateTimeRangePicker,
  DatePickerTrigger,
  getDefaultDateRangePresets,
  getDefaultDateTimeRangePresets,
}
export type { DateRange, DateRangePreset }
