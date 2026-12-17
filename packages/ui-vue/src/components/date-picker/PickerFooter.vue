<script setup lang="ts">
import { Button } from "@workspace/ui-vue/components/button"

// Playlog: Apply footer: 1px border above, padding 16, Clear (ghost) on the left, Apply (default) on the right.
defineProps<{ canClear: boolean; canApply: boolean }>()
const emit = defineEmits<{ clear: []; apply: [] }>()
</script>

<template>
  <div data-slot="date-picker-footer" class="flex items-center justify-between border-t-(length:--pl-border-width) border-border p-4">
    <Button type="button" variant="ghost" :disabled="!canClear" @click="emit('clear')">Clear</Button>
    <Button type="button" :disabled="!canApply" @click="emit('apply')">Apply</Button>
  </div>
</template>
