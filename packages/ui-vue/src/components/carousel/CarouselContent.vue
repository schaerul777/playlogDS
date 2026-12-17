<script setup lang="ts">
import type { WithClassAsProps } from "./interface"
import { cn } from "@workspace/ui-vue/lib/utils" // Playlog: brand-aware merger
import { useCarousel } from "./useCarousel"

defineOptions({
  inheritAttrs: false,
})

const props = defineProps<WithClassAsProps>()

const { carouselRef: emblaRef, orientation } = useCarousel()
// Playlog: function ref hands the node to Embla (a string ref trips noUnusedLocals in vue-tsc)
function setNode(el: unknown) {
  emblaRef.value = el as HTMLElement | undefined
}
</script>

<template>
  <div
    :ref="setNode"
    data-slot="carousel-content"
    class="overflow-hidden"
  >
    <div
      :class="
        cn(
          'flex',
          orientation === 'horizontal' ? '-ml-4' : '-mt-4 flex-col',
          props.class,
        )"
      v-bind="$attrs"
    >
      <slot />
    </div>
  </div>
</template>
