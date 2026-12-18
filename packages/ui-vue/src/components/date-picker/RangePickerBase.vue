<script setup lang="ts">
import type { DateValue } from "reka-ui"
import type { CommitMode, DateRange, RangePickerProps } from "./utils"
import { computed, ref, toRef, useAttrs, useId } from "vue"
import { Button } from "@workspace/ui-vue/components/button"
import { Popover, PopoverContent } from "@workspace/ui-vue/components/popover"
import { RangeCalendar } from "@workspace/ui-vue/components/calendar"
import { useIsMobile } from "../sidebar/utils"
import DatePickerTrigger from "./DatePickerTrigger.vue"
import DateTextField from "./DateTextField.vue"
import PickerFooter from "./PickerFooter.vue"
import { fromCalendarDate, matchesDate, toCalendarDate, useDateFormat, withClock } from "./utils"

defineOptions({ inheritAttrs: false })

// Playlog: shared body of Date Range Picker and Date Time Range Picker (not exported). The same trigger and Popover, two months
// from md, optional presets on the left, optional START / END fields, optional Clear / Apply footer.
const props = withDefaults(
  defineProps<
    RangePickerProps & {
      withTime: boolean
      commit: CommitMode
      showInputs: boolean
    }
  >(),
  { modelValue: undefined, defaultValue: undefined, placeholder: "Select dates", disabled: undefined, invalid: undefined, clearable: undefined, size: "default", presets: undefined },
)
const emit = defineEmits<{ "update:modelValue": [range: DateRange | undefined] }>()
const attrs = useAttrs()

const inner = ref<DateRange | undefined>(props.defaultValue)
const range = computed(() => (props.modelValue !== undefined ? props.modelValue : inner.value))
function setRange(next: DateRange | undefined) {
  if (props.modelValue === undefined) inner.value = next
  emit("update:modelValue", next)
}
const open = ref(false)
const draft = ref<DateRange | undefined>(range.value)
const uid = useId()
const dayFormat = useDateFormat(toRef(() => props.locale), toRef(() => props.formatDate))
const timeFormat = computed(() => new Intl.DateTimeFormat(props.locale ?? "en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }))
const format = (d: Date) => (props.withTime && !props.formatDate ? `${dayFormat.value(d)}, ${timeFormat.value.format(d)}` : dayFormat.value(d))
const isMobile = useIsMobile()
const apply = computed(() => props.commit === "apply")
const shown = computed(() => (apply.value ? draft.value : range.value))

const label = computed(() => {
  const r = range.value
  if (!r?.from) return undefined
  return r.to ? `${format(r.from)} – ${format(r.to)}` : format(r.from)
})
const reversed = computed(() => !!(draft.value?.from && draft.value?.to && draft.value.from.getTime() > draft.value.to.getTime()))
const canApply = computed(() => !!(draft.value?.from && draft.value?.to) && !reversed.value)

function onOpenChange(next: boolean) {
  if (next) draft.value = range.value
  open.value = next
}
function update(next: DateRange | undefined) {
  if (apply.value) draft.value = next
  else setRange(next)
}

// The calendar holds a partly picked range (start only) while the popover is open; the value changes when it is complete.
// A typed range with start after end is drawn flipped, so the calendar never gets a backwards range.
const model = computed(() => {
  const r = shown.value
  const flipped = !!(r?.from && r?.to && r.from.getTime() > r.to.getTime())
  const [a, b] = flipped ? [r?.to, r?.from] : [r?.from, r?.to]
  return { start: a ? toCalendarDate(a) : undefined, end: b ? toCalendarDate(b) : undefined }
})
function onSelect(value: { start?: DateValue; end?: DateValue }) {
  const from = value.start ? fromCalendarDate(value.start) : undefined
  const to = value.end ? fromCalendarDate(value.end) : undefined
  // Playlog: with time, a picked day keeps the clock already typed (start 00:00, end 23:59 by default).
  const next = props.withTime
    ? { from: from && withClock(from, shown.value?.from, 0, 0), to: to && withClock(to, shown.value?.to, 23, 59) }
    : { from, to }
  update(next.from || next.to ? next : undefined)
  if (!apply.value && next.from && next.to) open.value = false
}
function isDisabled(day: DateValue) {
  return matchesDate(props.disabledDates, fromCalendarDate(day))
}
function onClear() {
  draft.value = undefined
  setRange(undefined)
}
function onApply() {
  setRange(draft.value)
  open.value = false
}
</script>

<template>
  <Popover :open="open" @update:open="onOpenChange">
    <DatePickerTrigger
      v-bind="attrs"
      :id="id"
      :label="label"
      :placeholder="placeholder"
      :size="size"
      :invalid="invalid"
      :clearable="clearable"
      :disabled="disabled"
      :class="props.class"
      @clear="setRange(undefined)"
    />
    <PopoverContent class="flex w-auto flex-col gap-0 p-0" align="start">
      <div class="flex flex-row">
        <!-- Playlog: presets in a column on the left, ghost sm Buttons, a 1px border between them and the calendar. -->
        <div
          v-if="presets?.length"
          data-slot="date-range-presets"
          class="flex w-40 shrink-0 flex-col gap-1 border-r-(length:--pl-border-width) border-border p-2 max-md:hidden"
        >
          <Button
            v-for="preset in presets"
            :key="preset.label"
            variant="ghost"
            size="sm"
            class="justify-start"
            @click="
              () => {
                update(preset.range())
                if (!apply) open = false
              }
            "
          >
            {{ preset.label }}
          </Button>
        </div>
        <RangeCalendar
          :model-value="model"
          :default-placeholder="model.start"
          :number-of-months="isMobile ? 1 : 2"
          :locale="locale"
          :min-value="minDate ? toCalendarDate(minDate) : undefined"
          :max-value="maxDate ? toCalendarDate(maxDate) : undefined"
          :is-date-disabled="isDisabled"
          initial-focus
          v-bind="calendarProps"
          @update:model-value="onSelect"
        />
      </div>
      <!-- Playlog: START and END fields on the muted ground, 16 padding and gap, a 1px border above. -->
      <div v-if="showInputs" data-slot="date-range-inputs" class="flex gap-4 border-t-(length:--pl-border-width) border-border bg-muted p-4">
        <DateTextField
          :id="`${uid}-start`"
          label="Start"
          :value="shown?.from"
          :with-time="withTime"
          @update:value="(from) => update({ from, to: shown?.to })"
        />
        <DateTextField
          :id="`${uid}-end`"
          label="End"
          :value="shown?.to"
          :with-time="withTime"
          :invalid="reversed"
          @update:value="(to) => update({ from: shown?.from, to })"
        />
      </div>
      <PickerFooter v-if="apply" :can-clear="!!draft?.from || !!range?.from" :can-apply="canApply" @clear="onClear" @apply="onApply" />
    </PopoverContent>
  </Popover>
</template>
