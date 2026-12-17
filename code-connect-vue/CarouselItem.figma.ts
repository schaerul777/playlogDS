// url=https://www.figma.com/design/tXPbrKiAf5OvePCXIFx51F/playlogDS?node-id=282-4427
// source=packages/ui-vue/src/components/carousel/CarouselItem.vue
// component=CarouselItem
import figma from 'figma'
const instance = figma.selectedInstance

// `label` is the slide text in Figma; in code the slide holds any content.
const label = instance.getString('label')

export default {
  example: figma.code`<CarouselItem>${label}</CarouselItem>`,
  imports: ['import { CarouselItem } from "@workspace/ui-vue/components/carousel"'],
  id: 'carousel-item',
  metadata: { nestable: true },
}
