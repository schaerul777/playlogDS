// Playlog: same shape as TreeSelectOption in packages/ui/src/components/tree-select.tsx (React).
export type TreeSelectOption = {
  value: string
  label: string
  /** Shown on the right. A branch without a count shows the sum of its children. */
  count?: number
  children?: TreeSelectOption[]
}
