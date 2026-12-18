"use client"

import * as React from "react"
import { cn } from "@workspace/ui/lib/utils" // Playlog: brand-aware merger

import { Checkbox } from "@workspace/ui/components/checkbox"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@workspace/ui/components/input-group"
import { Icon } from "@workspace/ui/icons/icon" // Playlog: brand icon set

// Playlog: COMPONENT-SPECS Tree Select. A composition (shadcn has no registry item for it): Input Group search, an "All" row,
// and a tree of Checkbox rows with a count on the right. Hovering (or focusing) a row swaps the count for "Only", which selects
// just that branch. The panel has no surface of its own: put it in a Popover (`p-0`) or a Card, and add TreeSelectFooter if the
// choice needs Cancel and Apply. The value is the list of selected LEAF values; an empty list means "All".
type TreeSelectOption = {
  value: string
  label: string
  /** Shown on the right. A branch without a count shows the sum of its children. */
  count?: number
  children?: TreeSelectOption[]
}

type TreeSelectProps = {
  options: TreeSelectOption[]
  /** Selected leaf values. Empty means everything (the "All" row is selected). */
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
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
  className?: string
  "aria-label"?: string
}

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

function TreeSelect({
  options,
  value,
  defaultValue,
  onValueChange,
  allLabel,
  allCount,
  defaultExpanded,
  searchable = true,
  searchPlaceholder = "Search",
  emptyText = "No results",
  onlyLabel = "Only",
  formatCount = (n) => n.toLocaleString("en-US"),
  className,
  "aria-label": ariaLabel,
}: TreeSelectProps) {
  const [inner, setInner] = React.useState<string[]>(defaultValue ?? [])
  const selected = value ?? inner
  const selectedSet = React.useMemo(() => new Set(selected), [selected])
  const setSelected = (next: string[]) => {
    if (value === undefined) setInner(next)
    onValueChange?.(next)
  }

  const [expanded, setExpanded] = React.useState<Set<string>>(() => new Set(defaultExpanded))
  const [query, setQuery] = React.useState("")
  const searching = query.trim().length > 0

  const tree = React.useMemo(() => filterTree(options, query), [options, query])

  // Visible rows, depth first. While searching every branch is open.
  const rows = React.useMemo(() => {
    const out: Row[] = []
    const walk = (list: TreeSelectOption[], level: number, parent?: string) => {
      for (const node of list) {
        out.push({ node, level, parent })
        if (node.children?.length && (searching || expanded.has(node.value))) {
          walk(node.children, level + 1, node.value)
        }
      }
    }
    walk(tree, 1)
    return out
  }, [tree, expanded, searching])

  // The "All" row is hidden while searching, so it leaves the keyboard order too.
  const ids = React.useMemo(
    () => [...(searching ? [] : [ALL_ID]), ...rows.map((r) => r.node.value)],
    [rows, searching]
  )
  const [active, setActive] = React.useState(ALL_ID)
  const activeId = ids.includes(active) ? active : ids[0]
  const itemRefs = React.useRef(new Map<string, HTMLDivElement>())

  const focusRow = (id: string | undefined) => {
    if (!id) return
    setActive(id)
    itemRefs.current.get(id)?.focus()
  }

  const stateOf = (node: TreeSelectOption): boolean | "mixed" => {
    const leaves = leavesOf(node)
    const hits = leaves.filter((l) => selectedSet.has(l)).length
    return hits === 0 ? false : hits === leaves.length ? true : "mixed"
  }

  const toggle = (node: TreeSelectOption) => {
    const leaves = leavesOf(node)
    const next = new Set(selected)
    if (stateOf(node) === true) leaves.forEach((l) => next.delete(l))
    else leaves.forEach((l) => next.add(l))
    setSelected([...next])
  }
  const only = (node: TreeSelectOption) => setSelected(leavesOf(node))
  const clear = () => setSelected([])

  const toggleExpanded = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const allSelected = selected.length === 0
  const total = allCount ?? options.reduce((sum, n) => sum + countOf(n), 0)

  const onKeyDown = (event: React.KeyboardEvent, id: string, node?: TreeSelectOption) => {
    const index = ids.indexOf(id)
    const hasKids = !!node?.children?.length
    const open = !!node && (searching || expanded.has(node.value))
    switch (event.key) {
      case "ArrowDown":
        focusRow(ids[Math.min(index + 1, ids.length - 1)])
        break
      case "ArrowUp":
        if (index === 0 && searchable) {
          event.currentTarget.closest<HTMLElement>("[data-slot=tree-select]")
            ?.querySelector<HTMLInputElement>("[data-slot=input-group-control]")
            ?.focus()
        } else focusRow(ids[Math.max(index - 1, 0)])
        break
      case "Home":
        focusRow(ids[0])
        break
      case "End":
        focusRow(ids[ids.length - 1])
        break
      case "ArrowRight":
        if (hasKids && !open) toggleExpanded(node!.value)
        else if (hasKids && open) focusRow(ids[index + 1])
        break
      case "ArrowLeft": {
        if (hasKids && open && !searching) toggleExpanded(node!.value)
        else {
          const parent = rows.find((r) => r.node.value === id)?.parent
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
    "outline-none focus-visible:outline-(length:--pl-focus-ring-width) focus-visible:-outline-offset-(--pl-focus-ring-width) focus-visible:outline-solid focus-visible:outline-ring"
  )

  return (
    <div data-slot="tree-select" className={cn("flex w-full flex-col", className)}>
      {searchable && (
        <div className="p-3 pb-2">
          <InputGroup>
            <InputGroupAddon align="inline-start">
              <Icon name="search" />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              value={query}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault()
                  focusRow(ids[0])
                }
              }}
            />
          </InputGroup>
        </div>
      )}
      <div
        role="tree"
        aria-label={ariaLabel ?? allLabel}
        aria-multiselectable
        className={cn("flex max-h-80 flex-col gap-0.5 overflow-y-auto overscroll-contain px-3 pb-3", !searchable && "pt-3")}
      >
        {/* The "All" row: a single choice (radio look), selected while nothing else is. */}
        {!searching && (
          <div
            ref={(el) => {
              if (el) itemRefs.current.set(ALL_ID, el)
              else itemRefs.current.delete(ALL_ID)
            }}
            role="treeitem"
            aria-level={1}
            aria-selected={allSelected}
            tabIndex={activeId === ALL_ID ? 0 : -1}
            data-selected={allSelected ? "" : undefined}
            onFocus={() => setActive(ALL_ID)}
            onClick={clear}
            onKeyDown={(e) => onKeyDown(e, ALL_ID)}
            className={cn(
              rowClass,
              "pl-3 data-selected:bg-surface-selected data-selected:font-semibold data-selected:text-ink-heading"
            )}
          >
            {/* Playlog: mirrors Radio Group (18px circle, 1.5px input edge, 6px dot), drawn here because the row is the control. */}
            <span
              aria-hidden
              className={cn(
                "flex size-4.5 shrink-0 items-center justify-center rounded-(--pl-radius-full) border-(length:--pl-checkbox-border-width) bg-card transition-colors duration-(--pl-duration-fast) ease-out",
                allSelected ? "border-primary bg-primary" : "border-input group-hover/row:border-foreground"
              )}
            >
              {allSelected && <span className="size-1.5 rounded-(--pl-radius-full) bg-primary-foreground" />}
            </span>
            <span className="min-w-0 flex-1 truncate">{allLabel}</span>
            <span className="text-body-sm font-normal text-muted-foreground tabular-nums">{formatCount(total)}</span>
          </div>
        )}

        {rows.map(({ node, level }) => {
          const hasKids = !!node.children?.length
          const open = hasKids && (searching || expanded.has(node.value))
          const state = stateOf(node)
          return (
            <div
              key={node.value}
              ref={(el) => {
                if (el) itemRefs.current.set(node.value, el)
                else itemRefs.current.delete(node.value)
              }}
              role="treeitem"
              aria-level={level}
              aria-expanded={hasKids ? open : undefined}
              aria-checked={state}
              aria-keyshortcuts="O"
              tabIndex={activeId === node.value ? 0 : -1}
              onFocus={() => setActive(node.value)}
              onClick={() => toggle(node)}
              onKeyDown={(e) => {
                if (e.target === e.currentTarget) onKeyDown(e, node.value, node)
              }}
              className={rowClass}
              // Playlog: 12 base padding, 24 more per level.
              style={{ paddingLeft: 12 + (level - 1) * 24 }}
            >
              {hasKids ? (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={`${open ? "Collapse" : "Expand"} ${node.label}`}
                  disabled={searching}
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleExpanded(node.value)
                  }}
                  className="-mr-1 flex size-4 shrink-0 items-center justify-center rounded-sm text-muted-foreground disabled:cursor-default"
                >
                  <Icon
                    name="chevron-right"
                    className={cn("size-4 transition-transform duration-(--pl-duration-fast) ease-out", open && "rotate-90")}
                  />
                </button>
              ) : (
                <span aria-hidden className="-mr-1 size-4 shrink-0" />
              )}
              <Checkbox
                tabIndex={-1}
                aria-hidden
                checked={state === true}
                indeterminate={state === "mixed"}
                className="pointer-events-none"
              />
              <span className="min-w-0 flex-1 truncate">{node.label}</span>
              {/* Playlog: the count and "Only" share one cell; hover or keyboard focus swaps them. */}
              <span className="grid shrink-0 justify-items-end">
                <span className="pointer-events-none col-start-1 row-start-1 text-muted-foreground tabular-nums transition-opacity duration-(--pl-duration-fast) group-hover/row:opacity-0 group-focus-visible/row:opacity-0">
                  {formatCount(countOf(node))}
                </span>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={`${onlyLabel} ${node.label}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    only(node)
                  }}
                  className="pointer-events-none col-start-1 row-start-1 rounded-sm px-1 text-body-sm font-semibold text-ink-heading opacity-0 transition-opacity duration-(--pl-duration-fast) group-hover/row:pointer-events-auto group-hover/row:opacity-100 group-focus-visible/row:opacity-100 hover:underline"
                >
                  {onlyLabel}
                </button>
              </span>
            </div>
          )
        })}

        {searching && rows.length === 0 && (
          <p className="px-3 py-2 text-center text-body-sm text-muted-foreground">{emptyText}</p>
        )}
      </div>
    </div>
  )
}

function TreeSelectFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="tree-select-footer"
      // Playlog: as the Date Picker footer: 1px border above, padding 12 16, summary left, actions right.
      className={cn("flex items-center gap-2 border-t-(length:--pl-border-width) border-border px-4 py-3", className)}
      {...props}
    />
  )
}

export { TreeSelect, TreeSelectFooter, type TreeSelectOption, type TreeSelectProps }
