// url=https://www.figma.com/design/tXPbrKiAf5OvePCXIFx51F/playlogDS?node-id=79-798
// source=packages/ui/src/components/combobox.tsx
// component=ComboboxItem
import figma from 'figma'
const instance = figma.selectedInstance

// `variant` checkbox -> variant="checkbox" with a count and an Only handler.
// `state` is Figma-only (highlighted and selected come from Base UI), except disabled -> disabled.
const label = instance.getString('label')
const variant = instance.getEnum('variant', { default: 'default', checkbox: 'checkbox' })
const count = instance.getString('count')
const disabled = instance.getEnum('state', { default: false, highlighted: false, selected: false, disabled: true })

export default {
  example: variant === 'checkbox'
    ? figma.code`<ComboboxItem value="${label}" variant="checkbox" count="${count}" onOnly={() => {}}${disabled ? ' disabled' : ''}>${label}</ComboboxItem>`
    : figma.code`<ComboboxItem value="${label}"${disabled ? ' disabled' : ''}>${label}</ComboboxItem>`,
  imports: ['import { ComboboxItem } from "@workspace/ui/components/combobox"'],
  id: 'combobox-item',
  metadata: { nestable: true },
}
