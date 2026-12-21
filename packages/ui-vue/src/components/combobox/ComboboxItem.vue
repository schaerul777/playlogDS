<script setup lang="ts">
import type { ComboboxItemEmits, ComboboxItemProps } from "reka-ui"
import type { HTMLAttributes } from "vue"
import { computed } from "vue"
import { Icon } from "@workspace/ui-vue/icons"
import { cn } from "@workspace/ui-vue/lib/utils" // Playlog: brand-aware merger
import { ComboboxItem, ComboboxItemIndicator, useForwardPropsEmits } from "reka-ui"

const props = withDefaults(
  defineProps<
    ComboboxItemProps & {
      class?: HTMLAttributes["class"]
      // Playlog: "checkbox" is the multi-select row (Checkbox at the left, count and "Only" at the right), as TreeSelect rows.
      variant?: "default" | "checkbox"
      // Count at the right of a checkbox row; hover or focus swaps it for "Only".
      count?: string | number
      // Playlog: show "Only" and emit `only` when it is pressed. The caller sets the value to just this item.
      showOnly?: boolean
      onlyLabel?: string
    }
  >(),
  { variant: "default", showOnly: false, onlyLabel: "Only" },
)
const emits = defineEmits<ComboboxItemEmits & { only: [] }>()

const delegatedProps = computed(() => {
  const { class: _class, variant: _v, count: _c, showOnly: _s, onlyLabel: _o, ...delegated } = props
  return delegated
})
const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <ComboboxItem
    v-if="variant === 'checkbox'"
    data-slot="combobox-item"
    data-variant="checkbox"
    v-bind="forwarded"
    :class="
      cn(
        // Playlog: checkbox row as TreeSelect rows. Height 36, radius 2, gap 10, 12 gutter; highlight accent.
        'group/row relative flex h-9 w-full shrink-0 cursor-default items-center gap-2.5 rounded-sm px-3 text-body-sm text-foreground outline-hidden select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-(--pl-opacity-disabled)',
        props.class,
      )
    "
  >
    <!-- Playlog: the row owns selection, so this box is only a picture of data-state (same look as Checkbox). -->
    <span
      aria-hidden="true"
      data-slot="combobox-item-checkbox"
      class="pointer-events-none flex size-4.5 shrink-0 items-center justify-center rounded-sm border-(length:--pl-checkbox-border-width) border-input bg-card text-transparent transition-colors duration-(--pl-duration-fast) ease-out group-data-[state=checked]/row:border-primary group-data-[state=checked]/row:bg-primary group-data-[state=checked]/row:text-primary-foreground"
    >
      <Icon name="check" class="size-3.5" />
    </span>
    <span class="min-w-0 flex-1 truncate"><slot /></span>
    <span v-if="count !== undefined || showOnly" class="relative flex h-full shrink-0 items-center justify-end">
      <span
        v-if="count !== undefined"
        :class="
          cn(
            'pointer-events-none text-body-sm text-muted-foreground tabular-nums',
            showOnly && 'group-data-[highlighted]/row:opacity-0 group-hover/row:opacity-0',
          )
        "
      >
        {{ count }}
      </span>
      <button
        v-if="showOnly"
        type="button"
        tabindex="-1"
        :aria-label="onlyLabel"
        class="absolute right-0 hidden cursor-pointer rounded-xs px-1 text-body-sm font-semibold text-ink-heading group-data-[highlighted]/row:block group-hover/row:block hover:underline"
        @pointerdown.stop
        @mousedown.prevent
        @pointerup.stop
        @mouseup.stop
        @click.prevent.stop="emits('only')"
      >
        {{ onlyLabel }}
      </button>
    </span>
  </ComboboxItem>
  <ComboboxItem
    v-else
    data-slot="combobox-item"
    v-bind="forwarded"
    :class="
      cn(
        // Playlog: as the Select item. Height 32, radius 2, body-sm; highlight accent; selected surface-selected + ink-heading.
        'relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-body-sm text-foreground outline-hidden select-none data-[state=checked]:bg-surface-selected data-[state=checked]:text-ink-heading data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[highlighted]:data-[state=checked]:bg-accent data-[highlighted]:data-[state=checked]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-(--pl-opacity-disabled) [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=\'size-\'])]:size-4',
        props.class,
      )
    "
  >
    <slot />
    <span class="pointer-events-none absolute right-2 flex size-4 items-center justify-center">
      <ComboboxItemIndicator>
        <Icon name="check" class="pointer-events-none" />
      </ComboboxItemIndicator>
    </span>
  </ComboboxItem>
</template>
