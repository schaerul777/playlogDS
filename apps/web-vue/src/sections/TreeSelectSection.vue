<script setup lang="ts">
import { ref } from "vue"
import { Button } from "@workspace/ui-vue/components/button"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui-vue/components/popover"
import { TreeSelect, TreeSelectFooter } from "@workspace/ui-vue/components/tree-select"
import type { TreeSelectOption } from "@workspace/ui-vue/components/tree-select"
import { Icon } from "@workspace/ui-vue/icons"

// Static example data only: no network. Same data as the React playground.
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

const leaves = (n: TreeSelectOption): TreeSelectOption[] => (n.children?.length ? n.children.flatMap(leaves) : [n])
const LEAF_COUNT = new Map(REGIONS.flatMap(leaves).map((l) => [l.value, l.count ?? 0]))

const value = ref<string[]>(["bandung", "depok"])

// Popover with an Apply footer: keeps a draft while open, Cancel or closing discards it.
const open = ref(false)
const applied = ref<string[]>([])
const draft = ref<string[]>([])
const sum = (v: string[]) => (v.length ? v.reduce((s, l) => s + (LEAF_COUNT.get(l) ?? 0), 0) : TOTAL)
const summary = (v: string[]) => (v.length === 0 ? "All Indonesia" : `${v.length} selected`)
function onOpenChange(next: boolean) {
  if (next) draft.value = applied.value
  open.value = next
}
function apply() {
  applied.value = draft.value
  open.value = false
}
</script>

<template>
  <section id="tree-select" class="flex flex-col gap-4">
    <p class="text-caption font-medium tracking-wide text-muted-foreground uppercase">Controls</p>
    <h2 class="text-h3 font-bold text-ink-heading">Tree Select</h2>
    <p class="text-caption text-muted-foreground">
      Hover or focus a row to swap its count for "Only". Keyboard: arrows move, Right and Left open and close, Space toggles, O selects only.
    </p>
    <div class="flex flex-wrap items-start gap-8">
      <div class="flex flex-col gap-2">
        <p class="text-caption text-muted-foreground">Inline, v-model</p>
        <div class="w-96 rounded-lg bg-popover shadow-(--pl-shadow-overlay)">
          <TreeSelect
            v-model="value"
            :options="REGIONS"
            all-label="All Indonesia"
            :all-count="TOTAL"
            :default-expanded="['jabar']"
            search-placeholder="Search province, city or district"
          />
        </div>
        <p class="text-caption text-muted-foreground">value: {{ JSON.stringify(value) }}</p>
      </div>
      <div class="flex flex-col gap-2">
        <p class="text-caption text-muted-foreground">In a Popover with Cancel and Apply</p>
        <Popover :open="open" @update:open="onOpenChange">
          <PopoverTrigger as-child>
            <Button variant="outline">
              <Icon name="location" />
              {{ summary(applied) }}
              <Icon name="chevron-down" class="size-4 text-muted-foreground" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" class="w-96 gap-0 p-0">
            <TreeSelect
              v-model="draft"
              :options="REGIONS"
              all-label="All Indonesia"
              :all-count="TOTAL"
              :default-expanded="['jakarta']"
              search-placeholder="Search province, city or district"
            />
            <TreeSelectFooter>
              <span class="mr-auto truncate text-body-sm text-muted-foreground">{{ summary(draft) }}</span>
              <Button variant="ghost" @click="open = false">Cancel</Button>
              <Button @click="apply">Show {{ sum(draft).toLocaleString("en-US") }} billboards</Button>
            </TreeSelectFooter>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  </section>
</template>
