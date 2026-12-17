import type { UnwrapRefCarouselApi as CarouselApi, CarouselEmits, CarouselProps } from "./interface"
import emblaCarouselVue from "embla-carousel-vue"
import { inject, onMounted, provide, ref } from "vue"

// Playlog: provide/inject replaces @vueuse/core createInjectionState (no extra dependency)
function createCarouselState({
    opts,
    orientation,
    plugins,
}: CarouselProps, emits: CarouselEmits) {
    const [emblaNode, emblaApi] = emblaCarouselVue({
      ...opts,
      axis: orientation === "horizontal" ? "x" : "y",
    }, plugins)

    function scrollPrev() {
      emblaApi.value?.scrollPrev()
    }
    function scrollNext() {
      emblaApi.value?.scrollNext()
    }

    const canScrollNext = ref(false)
    const canScrollPrev = ref(false)

    function onSelect(api: CarouselApi) {
      canScrollNext.value = api?.canScrollNext() || false
      canScrollPrev.value = api?.canScrollPrev() || false
    }

    onMounted(() => {
      if (!emblaApi.value)
        return

      emblaApi.value?.on("init", onSelect)
      emblaApi.value?.on("reInit", onSelect)
      emblaApi.value?.on("select", onSelect)

      emits("init-api", emblaApi.value)
    })

    return { carouselRef: emblaNode, carouselApi: emblaApi, canScrollPrev, canScrollNext, scrollPrev, scrollNext, orientation }
}

type CarouselState = ReturnType<typeof createCarouselState>
const CarouselKey = Symbol("carousel")

function useProvideCarousel(props: CarouselProps, emits: CarouselEmits) {
  const state = createCarouselState(props, emits)
  provide(CarouselKey, state)
  return state
}

function useCarousel() {
  const carouselState = inject<CarouselState | undefined>(CarouselKey, undefined)

  if (!carouselState)
    throw new Error("useCarousel must be used within a <Carousel />")

  return carouselState
}

export { useCarousel, useProvideCarousel }
