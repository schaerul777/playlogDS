// url=https://www.figma.com/design/tXPbrKiAf5OvePCXIFx51F/playlogDS?node-id=282-4541
// source=packages/ui/src/components/resizable.tsx
// component=ResizablePanelGroup
import figma from 'figma'
const instance = figma.selectedInstance

// `orientation` is the layout direction of the panels: horizontal puts them side by side (a vertical line between).
const orientation = instance.getEnum('orientation', { horizontal: 'horizontal', vertical: 'vertical' })
// `withHandle` shows the grip on the handle; in code it is a prop of ResizableHandle.
const withHandle = instance.getEnum('withHandle', { true: true, false: false })

export default {
  example: figma.code`<ResizablePanelGroup orientation="${orientation}">
  <ResizablePanel defaultSize={50}>One</ResizablePanel>
  ${withHandle ? '<ResizableHandle withHandle />' : '<ResizableHandle />'}
  <ResizablePanel defaultSize={50}>Two</ResizablePanel>
</ResizablePanelGroup>`,
  imports: [
    'import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@workspace/ui/components/resizable"',
  ],
  id: 'resizable-panel-group',
  metadata: { nestable: false },
}
