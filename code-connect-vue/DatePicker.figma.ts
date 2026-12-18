// url=https://www.figma.com/design/tXPbrKiAf5OvePCXIFx51F/playlogDS?node-id=154-2055
// source=packages/ui-vue/src/components/date-picker/DatePicker.vue
// component=DatePicker
import figma from 'figma'
const instance = figma.selectedInstance

// `state` and `open` are Figma-only; `commit` is the `commit` prop (apply adds the Clear / Apply footer). Disabled and invalid are props; hover and focus come from the browser and
// the popover opens on click. The placeholder is the text of the nested Input. The value is a plain Date.
const state = instance.getEnum('state', { default: 'default', hover: 'hover', focus: 'focus', disabled: 'disabled', invalid: 'invalid' })
const commit = instance.getEnum('commit', { auto: 'auto', apply: 'apply' })
const commitAttr = commit === 'apply' ? ' commit="apply"' : ''
const input = instance.findInstance('input')
const placeholder = input && 'getString' in input ? input.getString('placeholder') : 'Select date'
const placeholderAttr = placeholder && placeholder !== 'Select date' ? ` placeholder="${placeholder}"` : ''
const stateAttr = state === 'disabled' ? ' disabled' : state === 'invalid' ? ' invalid aria-describedby="date-error"' : ''

export default {
  example: figma.code`<DatePicker v-model="date"${commitAttr}${placeholderAttr}${stateAttr} />`,
  imports: ['import { DatePicker } from "@workspace/ui-vue/components/date-picker"'],
  id: 'date-picker',
  metadata: { nestable: true },
}
