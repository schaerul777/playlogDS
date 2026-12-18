<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { cn } from "@workspace/ui-vue/lib/utils" // Playlog: brand-aware merger

const props = defineProps<{ class?: HTMLAttributes["class"] }>()
</script>

<template>
  <div
    data-slot="tree-select-footer"
    :class="
      // Playlog: as the Date Picker footer: 1px border above, padding 12 16, summary left, actions right.
      cn('flex items-center gap-2 border-t-(length:--pl-border-width) border-border px-4 py-3', props.class)
    "
  >
    <slot />
  </div>
</template>
