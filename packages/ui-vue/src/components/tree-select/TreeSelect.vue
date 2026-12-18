<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { computed, nextTick, ref } from "vue"
import { Checkbox } from "@workspace/ui-vue/components/checkbox"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@workspace/ui-vue/components/input-group"
import { Icon } from "@workspace/ui-vue/icons"
import { cn } from "@workspace/ui-vue/lib/utils" // Playlog: brand-aware merger
import type { TreeSelectOption } from "./types"

// Playlog: COMPONENT-SPECS Tree Select. Port of packages/ui/src/components/tree-select.tsx (React): Input Group search,
// an "All" row and a tree of Checkbox rows with a count on the right. Hover or focus swaps the count for "Only".
// The value (v-model) is the list of selected LEAF values; an empty list means "All".
const props = withDefaults(
  defineProps<{
    options: TreeSelectOption[]
    /** Label of the first row, for example "All Indonesia". */
    allLabel: string
    /** Count of the first row. Defaults to the sum of the top level. */
    allCount?: number
    /** Branches that start open. */
    defaultExpanded?: string[]
    /** Set to false to hide the search field. */
    searchable?: boolean
    searchPlaceholder?: string
    emptyText?: string
    /** Text that replaces the count on hover. */
    onlyLabel?: string
    /** Defaults to `26,317` style. */
    formatCount?: (count: number) => string
    class?: HTMLAttributes["class"]
  }>(),
  {
    searchable: true,
    searchPlaceholder: "Search",
    emptyText: "No results",
    onlyLabel: "Only",
    formatCount: (n: number) => n.toLocaleString("en-US"),
  },
)

const selected = defineModel<string[]>({ default: () => [] })

const ALL_ID = "__all__"

function leavesOf(node: TreeSelectOption): string[] {
  return node.children?.length ? node.children.flatMap(leavesOf) : [node.value]
}
function countOf(node: TreeSelectOption): number {
  return node.count ?? (node.children ?? []).reduce((sum, c) => sum + countOf(c), 0)
}
// Keeps a node when it or a descendant matches; a matching branch keeps all its children.
function filterTree(nodes: TreeSelectOption[], query: string): TreeSelectOption[] {
  const q = query.trim().toLowerCase()
  if (!q) return nodes
  const walk = (list: TreeSelectOption[]): TreeSelectOption[] =>
    list.flatMap((node) => {
      if (node.label.toLowerCase().includes(q)) return [node]
      const kids = node.children ? walk(node.children) : []
      return kids.length ? [{ ...node, children: kids }] : []
    })
  return walk(nodes)
}

type Row = { node: TreeSelectOption; level: number; parent?: string }

const selectedSet = computed(() => new Set(selected.value))
const expanded = ref(new Set<string>(props.defaultExpanded))
const query = ref("")
const searching = computed(() => query.value.trim().length > 0)
const tree = computed(() => filterTree(props.options, query.value))

// Visible rows, depth first. While searching every branch is open.
const rows = computed(() => {
  const out: Row[] = []
  const walk = (list: TreeSelectOption[], level: number, parent?: string) => {
    for (const node of list) {
      out.push({ node, level, parent })
      if (node.children?.length && (searching.value || expanded.value.has(node.value))) {
        walk(node.children, level + 1, node.value)
      }
    }
  }
  walk(tree.value, 1)
  return out
})

// The "All" row is hidden while searching, so it leaves the keyboard order too.
const ids = computed(() => [...(searching.value ? [] : [ALL_ID]), ...rows.value.map((r) => r.node.value)])
const active = ref(ALL_ID)
const activeId = computed(() => (ids.value.includes(active.value) ? active.value : ids.value[0]))
const itemRefs = new Map<string, HTMLElement>()
function setRef(id: string, el: unknown) {
  if (el) itemRefs.set(id, el as HTMLElement)
  else itemRefs.delete(id)
}
const root = ref<HTMLElement>()

function focusRow(id: string | undefined) {
  if (!id) return
  active.value = id
  nextTick(() => itemRefs.get(id)?.focus())
}

function stateOf(node: TreeSelectOption): boolean | "mixed" {
  const leaves = leavesOf(node)
  const hits = leaves.filter((l) => selectedSet.value.has(l)).length
  return hits === 0 ? false : hits === leaves.length ? true : "mixed"
}
// Reka's Checkbox calls the partly selected state "indeterminate".
function checkboxValue(node: TreeSelectOption): boolean | "indeterminate" {
  const state = stateOf(node)
  return state === "mixed" ? "indeterminate" : state
}
function toggle(node: TreeSelectOption) {
  const leaves = leavesOf(node)
  const next = new Set(selected.value)
  if (stateOf(node) === true) leaves.forEach((l) => next.delete(l))
  else leaves.forEach((l) => next.add(l))
  selected.value = [...next]
}
function only(node: TreeSelectOption) {
  selected.value = leavesOf(node)
}
function clear() {
  selected.value = []
}
function toggleExpanded(id: string) {
  const next = new Set(expanded.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  expanded.value = next
}
const isOpen = (node: TreeSelectOption) => !!node.children?.length && (searching.value || expanded.value.has(node.value))

const allSelected = computed(() => selected.value.length === 0)
const total = computed(() => props.allCount ?? props.options.reduce((sum, n) => sum + countOf(n), 0))

function onKeyDown(event: KeyboardEvent, id: string, node?: TreeSelectOption) {
  const index = ids.value.indexOf(id)
  const hasKids = !!node?.children?.length
  const open = !!node && isOpen(node)
  switch (event.key) {
    case "ArrowDown":
      focusRow(ids.value[Math.min(index + 1, ids.value.length - 1)])
      break
    case "ArrowUp":
      if (index === 0 && props.searchable) {
        root.value?.querySelector<HTMLInputElement>("[data-slot=input-group-control]")?.focus()
      } else focusRow(ids.value[Math.max(index - 1, 0)])
      break
    case "Home":
      focusRow(ids.value[0])
      break
    case "End":
      focusRow(ids.value[ids.value.length - 1])
      break
    case "ArrowRight":
      if (hasKids && !open) toggleExpanded(node!.value)
      else if (hasKids && open) focusRow(ids.value[index + 1])
      break
    case "ArrowLeft": {
      if (hasKids && open && !searching.value) toggleExpanded(node!.value)
      else {
        const parent = rows.value.find((r) => r.node.value === id)?.parent
        if (parent) focusRow(parent)
      }
      break
    }
    case " ":
    case "Enter":
      if (node) toggle(node)
      else clear()
      break
    case "o":
    case "O":
      if (node && !event.metaKey && !event.ctrlKey && !event.altKey) only(node)
      else return
      break
    default:
      return
  }
  event.preventDefault()
}

const rowClass = cn(
  // Playlog: row 36 high (4px grid, fits the 18px box), radius 2 as menu items, body-sm. Hover surface-hover.
  "group/row relative flex h-9 w-full shrink-0 cursor-pointer items-center gap-2.5 rounded-sm pr-3 text-body-sm text-foreground select-none transition-colors duration-(--pl-duration-fast) ease-out hover:bg-accent",
  // Playlog: 2px ring drawn inside the row so the scroll area does not clip it.
  "outline-none focus-visible:outline-(length:--pl-focus-ring-width) focus-visible:-outline-offset-(--pl-focus-ring-width) focus-visible:outline-solid focus-visible:outline-ring",
)
</script>

<template>
  <div ref="root" data-slot="tree-select" :class="cn('flex w-full flex-col', props.class)">
    <div v-if="searchable" class="p-3 pb-2">
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <Icon name="search" />
        </InputGroupAddon>
        <InputGroupInput
          v-model="query"
          type="search"
          :placeholder="searchPlaceholder"
          :aria-label="searchPlaceholder"
          @keydown.down.prevent="focusRow(ids[0])"
        />
      </InputGroup>
    </div>
    <div
      role="tree"
      :aria-label="allLabel"
      aria-multiselectable="true"
      :class="cn('flex max-h-80 flex-col gap-0.5 overflow-y-auto overscroll-contain px-3 pb-3', !searchable && 'pt-3')"
    >
      <!-- The "All" row: a single choice (radio look), selected while nothing else is. -->
      <div
        v-if="!searching"
        :ref="(el) => setRef(ALL_ID, el)"
        role="treeitem"
        :aria-level="1"
        :aria-selected="allSelected"
        :tabindex="activeId === ALL_ID ? 0 : -1"
        :data-selected="allSelected ? '' : undefined"
        :class="cn(rowClass, 'pl-3 data-selected:bg-surface-selected data-selected:font-semibold data-selected:text-ink-heading')"
        @focus="active = ALL_ID"
        @click="clear"
        @keydown="onKeyDown($event, ALL_ID)"
      >
        <!-- Playlog: mirrors Radio Group (18px circle, 1.5px input edge, 6px dot), drawn here because the row is the control. -->
        <span
          aria-hidden="true"
          :class="
            cn(
              'flex size-4.5 shrink-0 items-center justify-center rounded-(--pl-radius-full) border-(length:--pl-checkbox-border-width) bg-card transition-colors duration-(--pl-duration-fast) ease-out',
              allSelected ? 'border-primary bg-primary' : 'border-input group-hover/row:border-foreground',
            )
          "
        >
          <span v-if="allSelected" class="size-1.5 rounded-(--pl-radius-full) bg-primary-foreground" />
        </span>
        <span class="min-w-0 flex-1 truncate">{{ allLabel }}</span>
        <span class="text-body-sm font-normal text-muted-foreground tabular-nums">{{ formatCount(total) }}</span>
      </div>

      <div
        v-for="{ node, level } in rows"
        :key="node.value"
        :ref="(el) => setRef(node.value, el)"
        role="treeitem"
        :aria-level="level"
        :aria-expanded="node.children?.length ? isOpen(node) : undefined"
        :aria-checked="stateOf(node) === 'mixed' ? 'mixed' : stateOf(node)"
        aria-keyshortcuts="O"
        :tabindex="activeId === node.value ? 0 : -1"
        :class="rowClass"
        :style="{ paddingLeft: `${12 + (level - 1) * 24}px` }"
        @focus="active = node.value"
        @click="toggle(node)"
        @keydown="$event.target === $event.currentTarget && onKeyDown($event, node.value, node)"
      >
        <button
          v-if="node.children?.length"
          type="button"
          tabindex="-1"
          :aria-label="`${isOpen(node) ? 'Collapse' : 'Expand'} ${node.label}`"
          :disabled="searching"
          class="-mr-1 flex size-4 shrink-0 items-center justify-center rounded-sm text-muted-foreground disabled:cursor-default"
          @click.stop="toggleExpanded(node.value)"
        >
          <Icon
            name="chevron-right"
            :class="cn('size-4 transition-transform duration-(--pl-duration-fast) ease-out', isOpen(node) && 'rotate-90')"
          />
        </button>
        <span v-else aria-hidden="true" class="-mr-1 size-4 shrink-0" />
        <Checkbox
          tabindex="-1"
          aria-hidden="true"
          :model-value="checkboxValue(node)"
          class="pointer-events-none"
        />
        <span class="min-w-0 flex-1 truncate">{{ node.label }}</span>
        <!-- Playlog: the count and "Only" share one cell; hover or keyboard focus swaps them. -->
        <span class="grid shrink-0 justify-items-end">
          <span
            class="pointer-events-none col-start-1 row-start-1 text-muted-foreground tabular-nums transition-opacity duration-(--pl-duration-fast) group-hover/row:opacity-0 group-focus-visible/row:opacity-0"
          >
            {{ formatCount(countOf(node)) }}
          </span>
          <button
            type="button"
            tabindex="-1"
            :aria-label="`${onlyLabel} ${node.label}`"
            class="pointer-events-none col-start-1 row-start-1 rounded-sm px-1 text-body-sm font-semibold text-ink-heading opacity-0 transition-opacity duration-(--pl-duration-fast) group-hover/row:pointer-events-auto group-hover/row:opacity-100 group-focus-visible/row:opacity-100 hover:underline"
            @click.stop="only(node)"
          >
            {{ onlyLabel }}
          </button>
        </span>
      </div>

      <p v-if="searching && rows.length === 0" class="px-3 py-2 text-center text-body-sm text-muted-foreground">
        {{ emptyText }}
      </p>
    </div>
  </div>
</template>
