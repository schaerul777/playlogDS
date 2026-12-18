// url=https://www.figma.com/design/tXPbrKiAf5OvePCXIFx51F/playlogDS?node-id=282-4501
// source=packages/ui-vue/src/components/carousel/Carousel.vue
// component=Carousel
import figma from 'figma'
const instance = figma.selectedInstance

const orientation = instance.getEnum('orientation', { horizontal: 'horizontal', vertical: 'vertical' })
// `position` (first, middle, last) is Figma-only: it previews the scroll state (CarouselPrevious or
// CarouselNext disabled at the ends). In code the buttons disable themselves.

// Carousel has no slot: it composes a CarouselItem instance, rendered by its own template.
let itemCode
const item = instance.findConnectedInstance('carousel-item')
if (item && item.type === 'INSTANCE') {
  itemCode = item.executeTemplate().example
}

const orientationAttr = orientation !== 'horizontal' ? figma.code` orientation="${orientation}"` : ''

export default {
  example: figma.code`<Carousel${orientationAttr}>
  <CarouselContent>
    ${itemCode || ''}
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>`,
  imports: [
    'import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@workspace/ui-vue/components/carousel"',
  ],
  id: 'carousel',
  metadata: { nestable: false },
}
