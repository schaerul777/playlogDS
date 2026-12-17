// url=https://www.figma.com/design/tXPbrKiAf5OvePCXIFx51F/playlogDS?node-id=154-2333
// source=packages/ui-vue/src/components/date-picker/DateRangePicker.vue
// component=DateRangePicker
import figma from 'figma'
const instance = figma.selectedInstance

// `open` is Figma-only (the popover); `commit` and `showInputs` are the props `commit` and `show-inputs`. The presets column is shown in the open variant: pass `presets` in code,
// for example getDefaultDateRangePresets(). Two months show from 768px up and one below it. The value is `{ from, to }` of Dates.
const open = instance.getEnum('open', { false: 'false', true: 'true' })
const commit = instance.getEnum('commit', { auto: 'auto', apply: 'apply' })
const showInputs = instance.getEnum('showInputs', { false: 'false', true: 'true' })
const extra = `${commit === 'apply' ? ' commit="apply"' : ''}${showInputs === 'true' ? ' show-inputs' : ''}`
const presets = open === 'true' ? ' :presets="getDefaultDateRangePresets()"' : ''

export default {
  example: figma.code`<DateRangePicker v-model="range"${presets}${extra} />`,
  imports: ['import { DateRangePicker, getDefaultDateRangePresets } from "@workspace/ui-vue/components/date-picker"'],
  id: 'date-range-picker',
  metadata: { nestable: true },
}
