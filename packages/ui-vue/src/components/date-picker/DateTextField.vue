<script setup lang="ts">
import { ref, watch } from "vue"
import { Input } from "@workspace/ui-vue/components/input"
import { Label } from "@workspace/ui-vue/components/label"
import { Icon } from "@workspace/ui-vue/icons"
import { formatInput, parseInput } from "./utils"

// Playlog: START / END text field: typeable, `YYYY/MM/DD` (`YYYY/MM/DD HH:mm` with time), calendar icon at the end.
const props = defineProps<{
  id: string
  label: string
  value?: Date
  withTime: boolean
  invalid?: boolean
}>()
const emit = defineEmits<{ "update:value": [date: Date | undefined] }>()

const text = ref(formatInput(props.value, props.withTime))
// Re-sync from `value` (calendar pick, preset, Clear) unless the typed text already means the same date.
watch(
  () => [props.value?.getTime(), props.withTime] as const,
  () => {
    const typed = parseInput(text.value, props.withTime)
    const same = props.value ? typed?.getTime() === props.value.getTime() : text.value === ""
    if (!same && !(props.value === undefined && text.value !== "" && typed === null)) text.value = formatInput(props.value, props.withTime)
  },
)
const bad = () => props.invalid || (text.value !== "" && parseInput(text.value, props.withTime) === null)

function onInput(next: string | number | undefined) {
  const value = String(next ?? "")
  text.value = value
  if (value === "") emit("update:value", undefined)
  else {
    const parsed = parseInput(value, props.withTime)
    if (parsed) emit("update:value", parsed)
  }
}
</script>

<template>
  <div class="flex min-w-0 flex-1 flex-col gap-1.5">
    <!-- Playlog: eyebrow-uppercase (12/16, 600, 4%, uppercase), muted-foreground. -->
    <Label :for="id" class="text-eyebrow font-semibold text-muted-foreground uppercase">{{ label }}</Label>
    <div class="relative">
      <Input
        :id="id"
        :model-value="text"
        inputmode="numeric"
        autocomplete="off"
        :placeholder="withTime ? 'YYYY/MM/DD HH:mm' : 'YYYY/MM/DD'"
        :aria-invalid="bad() || undefined"
        class="pr-9"
        @update:model-value="onInput"
      />
      <Icon name="calendar" class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  </div>
</template>
