// url=https://www.figma.com/design/tXPbrKiAf5OvePCXIFx51F/playlogDS?node-id=290-4518
// source=packages/ui/src/components/tree-select.tsx
// component=TreeSelectFooter
import figma from 'figma'
const instance = figma.selectedInstance

// Summary text and the two buttons are children in code; the labels come from the nested Button instances.
const summary = instance.getString('summary')
const cancel = instance.findInstance('cancel')
const action = instance.findInstance('action')
const cancelLabel = cancel && 'getString' in cancel ? cancel.getString('label') : 'Cancel'
const actionLabel = action && 'getString' in action ? action.getString('label') : 'Apply'

export default {
  example: figma.code`<TreeSelectFooter>
  <span className="mr-auto truncate text-body-sm text-muted-foreground">${summary}</span>
  <Button variant="ghost" onClick={onCancel}>${cancelLabel}</Button>
  <Button onClick={onApply}>${actionLabel}</Button>
</TreeSelectFooter>`,
  imports: [
    'import { TreeSelectFooter } from "@workspace/ui/components/tree-select"',
    'import { Button } from "@workspace/ui/components/button"',
  ],
  id: 'tree-select-footer',
  metadata: { nestable: true },
}
