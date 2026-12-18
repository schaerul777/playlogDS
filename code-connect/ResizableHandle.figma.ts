// url=https://www.figma.com/design/tXPbrKiAf5OvePCXIFx51F/playlogDS?node-id=282-4514
// source=packages/ui/src/components/resizable.tsx
// component=ResizableHandle
import figma from 'figma'
const instance = figma.selectedInstance

// `orientation` and `state` are Figma-only: the handle takes its direction from the ResizablePanelGroup,
// and focus comes from the browser. `withHandle` is the code prop.
const withHandle = instance.getEnum('withHandle', { true: true, false: false })

export default {
  example: withHandle ? figma.code`<ResizableHandle withHandle />` : figma.code`<ResizableHandle />`,
  imports: ['import { ResizableHandle } from "@workspace/ui/components/resizable"'],
  id: 'resizable-handle',
  metadata: { nestable: true },
}
