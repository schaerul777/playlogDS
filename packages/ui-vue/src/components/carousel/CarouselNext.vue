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

const { orientation, canScrollNext, scrollNext } = useCarousel()
</script>

<template>
  <Button
    data-slot="carousel-next"
    :disabled="!canScrollNext"
    :class="cn(
      'absolute touch-manipulation', // Playlog: square-cut, keeps the Button radius, size from Button icon-sm
      orientation === 'horizontal'
        ? 'inset-y-0 -right-12 my-auto'
        : '-bottom-12 left-1/2 -translate-x-1/2 rotate-90',
      props.class,
    )"
    :variant="variant"
    :size="size"
    @click="scrollNext"
  >
    <slot>
      <Icon name="chevron-right" />
      <span class="sr-only">Next slide</span>
    </slot>
  </Button>
</template>
