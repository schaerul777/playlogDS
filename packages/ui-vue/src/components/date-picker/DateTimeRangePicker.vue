<script setup lang="ts">
import type { DateRange, RangePickerProps } from "./utils"
import { useAttrs } from "vue"
import RangePickerBase from "./RangePickerBase.vue"

defineOptions({ inheritAttrs: false })

// Playlog: Lynx import. Range with a time of day: START / END fields `YYYY/MM/DD HH:mm`, always Clear / Apply.
withDefaults(defineProps<RangePickerProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  placeholder: "Select range",
  disabled: undefined,
  invalid: undefined,
  clearable: undefined,
  size: undefined,
  presets: undefined,
})
const emit = defineEmits<{ "update:modelValue": [range: DateRange | undefined] }>()
const attrs = useAttrs()
</script>

<template>
  <RangePickerBase
    v-bind="{ ...attrs, ...$props }"
    with-time
    commit="apply"
    show-inputs
    @update:model-value="(range) => emit('update:modelValue', range)"
  />
</template>
