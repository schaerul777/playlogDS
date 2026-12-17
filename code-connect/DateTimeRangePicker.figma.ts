// url=https://www.figma.com/design/tXPbrKiAf5OvePCXIFx51F/playlogDS?node-id=273-4462
// source=packages/ui/src/components/date-picker.tsx
// component=DateTimeRangePicker
import figma from 'figma'
const instance = figma.selectedInstance

// `open` is Figma-only (the popover). Always Clear / Apply with START and END fields (YYYY/MM/DD HH:mm).
// Pass minute presets in code with getDefaultDateTimeRangePresets().
const open = instance.getEnum('open', { false: 'false', true: 'true' })
const presets = open === 'true' ? ' presets={getDefaultDateTimeRangePresets()}' : ''

export default {
  example: figma.code`<DateTimeRangePicker value={range} onValueChange={setRange}${presets} />`,
  imports: ['import { DateTimeRangePicker, getDefaultDateTimeRangePresets } from "@workspace/ui/components/date-picker"'],
  id: 'date-time-range-picker',
  metadata: { nestable: true },
}
