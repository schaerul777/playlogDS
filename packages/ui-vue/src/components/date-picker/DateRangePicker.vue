<script setup lang="ts">
import type { CommitMode, DateRange, RangePickerProps } from "./utils"
import { useAttrs } from "vue"
import RangePickerBase from "./RangePickerBase.vue"

defineOptions({ inheritAttrs: false })

// Playlog: COMPONENT-SPECS Date Range Picker. The body lives in RangePickerBase (shared with DateTimeRangePicker).
withDefaults(
  defineProps<
    RangePickerProps & {
      /** `auto` closes once both ends are picked. `apply` keeps a draft and adds a Clear / Apply footer. */
      commit?: CommitMode
      /** Adds typeable START and END fields (`YYYY/MM/DD`) under the calendar. */
      showInputs?: boolean
    }
  >(),
  { modelValue: undefined, defaultValue: undefined, placeholder: undefined, disabled: undefined, invalid: undefined, clearable: undefined, size: undefined, presets: undefined, commit: "auto", showInputs: false },
)
const emit = defineEmits<{ "update:modelValue": [range: DateRange | undefined] }>()
const attrs = useAttrs()
</script>

<template>
  <RangePickerBase
    v-bind="{ ...attrs, ...$props }"
    :with-time="false"
    @update:model-value="(range) => emit('update:modelValue', range)"
  />
</template>
