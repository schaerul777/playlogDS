// url=https://www.figma.com/design/tXPbrKiAf5OvePCXIFx51F/playlogDS?node-id=290-4536
// source=packages/ui-vue/src/components/tree-select/TreeSelect.vue
// component=TreeSelect
import figma from 'figma'
const instance = figma.selectedInstance

// `searchable` is the `searchable` prop (false hides the search field). `footer` is Figma-only: the Apply footer is the separate
// TreeSelectFooter component, composed by the Popover around the tree. The rows (TreeSelectAllRow, TreeSelectRow) are drawn by
// TreeSelect from its `options`, so they have no template of their own; hover ("Only") and focus are CSS states, `checked` is
// derived from the v-model.
const searchable = instance.getBoolean('searchable')
const allRow = instance.findInstance('all-row')
const allLabel = allRow && 'getString' in allRow ? allRow.getString('label') : 'All Indonesia'
const search = instance.findInstance('input-group')
const placeholder = search && 'getString' in search ? search.getString('placeholder') : ''
const searchableAttr = searchable ? '' : '\n  :searchable="false"'
const placeholderAttr = searchable && placeholder ? `\n  search-placeholder="${placeholder}"` : ''

export default {
  example: figma.code`<TreeSelect
  v-model="value"
  :options="options"
  all-label="${allLabel}"${searchableAttr}${placeholderAttr}
/>`,
  imports: ['import { TreeSelect } from "@workspace/ui-vue/components/tree-select"'],
  id: 'tree-select',
  metadata: { nestable: true },
}
