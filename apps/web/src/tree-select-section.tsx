import * as React from "react"

import { Button } from "@workspace/ui/components/button"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import {
  TreeSelect,
  TreeSelectFooter,
  type TreeSelectOption,
} from "@workspace/ui/components/tree-select"
import { Icon } from "@workspace/ui/icons/icon"

// Static example data only: no network.
const REGIONS: TreeSelectOption[] = [
  {
    value: "jakarta",
    label: "DKI Jakarta",
    children: [
      { value: "jakarta-pusat", label: "Jakarta Pusat", count: 1894 },
      { value: "jakarta-selatan", label: "Jakarta Selatan", count: 2210 },
      { value: "jakarta-barat", label: "Jakarta Barat", count: 1302 },
      { value: "jakarta-timur", label: "Jakarta Timur", count: 1486 },
      { value: "jakarta-utara", label: "Jakarta Utara", count: 950 },
    ],
  },
  {
    value: "jabar",
    label: "Jawa Barat",
    children: [
      { value: "bandung", label: "Bandung", count: 2104 },
      { value: "bekasi", label: "Bekasi", count: 1788 },
      { value: "bogor", label: "Bogor", count: 1230 },
      { value: "depok", label: "Depok", count: 794 },
    ],
  },
  {
    value: "jatim",
    label: "Jawa Timur",
    children: [
      { value: "surabaya", label: "Surabaya", count: 1980 },
      { value: "malang", label: "Malang", count: 920 },
      { value: "sidoarjo", label: "Sidoarjo", count: 704 },
    ],
  },
  {
    value: "jateng",
    label: "Jawa Tengah",
    children: [
      { value: "semarang", label: "Semarang", count: 1240 },
      { value: "solo", label: "Surakarta", count: 640 },
      { value: "magelang", label: "Magelang", count: 401 },
    ],
  },
  { value: "banten", label: "Banten", count: 1512 },
  { value: "bali", label: "Bali", count: 1198 },
  { value: "sumut", label: "Sumatera Utara", count: 1037 },
  { value: "diy", label: "DI Yogyakarta", count: 986 },
]

const TOTAL = 26317

function leaves(n: TreeSelectOption): TreeSelectOption[] {
  return n.children?.length ? n.children.flatMap(leaves) : [n]
}
const LEAF_COUNT = new Map(REGIONS.flatMap(leaves).map((l) => [l.value, l.count ?? 0]))

function RegionPopover() {
  const [open, setOpen] = React.useState(false)
  const [applied, setApplied] = React.useState<string[]>([])
  const [draft, setDraft] = React.useState<string[]>([])

  const sum = (v: string[]) => (v.length ? v.reduce((s, l) => s + (LEAF_COUNT.get(l) ?? 0), 0) : TOTAL)
  const summary = (v: string[]) => (v.length === 0 ? "All Indonesia" : `${v.length} selected`)

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        // Closing without Apply discards the draft.
        if (next) setDraft(applied)
        setOpen(next)
      }}
    >
      <PopoverTrigger render={<Button variant="outline" />}>
        <Icon name="location" />
        {summary(applied)}
        <Icon name="chevron-down" className="size-4 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-96 gap-0 p-0">
        <TreeSelect
          options={REGIONS}
          value={draft}
          onValueChange={setDraft}
          allLabel="All Indonesia"
          allCount={TOTAL}
          searchPlaceholder="Search province, city or district"
          defaultExpanded={["jakarta"]}
        />
        <TreeSelectFooter>
          <span className="mr-auto truncate text-body-sm text-muted-foreground">{summary(draft)}</span>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              setApplied(draft)
              setOpen(false)
            }}
          >
            Show {sum(draft).toLocaleString("en-US")} billboards
          </Button>
        </TreeSelectFooter>
      </PopoverContent>
    </Popover>
  )
}

export function TreeSelectSection() {
  const [value, setValue] = React.useState<string[]>(["bandung", "depok"])
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-h3 font-bold text-ink-heading">Tree Select</h2>
      <p className="text-caption text-muted-foreground">
        Hover or focus a row to swap its count for &quot;Only&quot;. Keyboard: arrows move, Right and Left open and close, Space toggles, O selects only.
      </p>
      <div className="flex flex-wrap items-start gap-8">
        <div className="flex flex-col gap-2">
          <p className="text-caption text-muted-foreground">Inline, controlled</p>
          <div className="w-96 rounded-lg bg-popover shadow-(--pl-shadow-overlay)">
            <TreeSelect
              options={REGIONS}
              value={value}
              onValueChange={setValue}
              allLabel="All Indonesia"
              allCount={TOTAL}
              defaultExpanded={["jabar"]}
              searchPlaceholder="Search province, city or district"
            />
          </div>
          <p className="text-caption text-muted-foreground">value: {JSON.stringify(value)}</p>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-caption text-muted-foreground">In a Popover with Cancel and Apply</p>
          <RegionPopover />
        </div>
      </div>
    </section>
  )
}
