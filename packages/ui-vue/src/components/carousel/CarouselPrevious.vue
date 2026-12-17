<script setup lang="ts">
import type { WithClassAsProps } from "./interface"
import type { ButtonVariants } from '@workspace/ui-vue/components/button'
import { Icon } from "@workspace/ui-vue/icons" // Playlog: brand icon set
import { cn } from "@workspace/ui-vue/lib/utils" // Playlog: brand-aware merger
import { Button } from '@workspace/ui-vue/components/button'
import { useCarousel } from "./useCarousel"

const props = withDefaults(defineProps<{
  variant?: ButtonVariants["variant"]
  size?: ButtonVariants["size"]
}
& WithClassAsProps>(), {
  variant: "outline",
  size: "icon-sm",
})

const { orientation, canScrollPrev, scrollPrev } = useCarousel()
</script>

<template>
  <Button
    data-slot="carousel-previous"
    :disabled="!canScrollPrev"
    :class="cn(
      'absolute touch-manipulation', // Playlog: square-cut, keeps the Button radius, size from Button icon-sm
      orientation === 'horizontal'
        ? 'inset-y-0 -left-12 my-auto'
        : '-top-12 left-1/2 -translate-x-1/2 rotate-90',
      props.class,
    )"
    :variant="variant"
    :size="size"
    @click="scrollPrev"
  >
    <slot>
      <Icon name="chevron-left" />
      <span class="sr-only">Previous slide</span>
    </slot>
  </Button>
</template>
