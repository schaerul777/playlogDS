<script setup lang="ts">
// Playlog: the only icon source (port of packages/ui/src/icons/icon.tsx). Glyphs are Remix Icon (`-line` outline and
// `-fill` solid), filled paths on a 24px grid. Path data is shared via @workspace/tokens.
import { useId } from "vue"

import {
  iconPaths,
  type IconName,
} from "@workspace/tokens/icons/icon-data"

defineOptions({ inheritAttrs: false })

withDefaults(
  defineProps<{
    /** Glyph from the Playlog icon set. */
    name: IconName
    /** Solid drawing for the active or selected state. Defaults to the outline. */
    filled?: boolean
    /** Rendered width and height in px. Defaults to 20 (the UI icon size). Component CSS can override it. */
    size?: number
    /** Accessible name. Without it the icon is decorative (aria-hidden). */
    title?: string
  }>(),
  { filled: false, size: 20, title: undefined }
)

const titleId = useId()
</script>

<template>
  <svg
    data-slot="icon"
    :data-icon-name="name"
    :data-filled="filled ? '' : undefined"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    :width="size"
    :height="size"
    fill="currentColor"
    :role="title ? 'img' : undefined"
    :aria-labelledby="title ? titleId : undefined"
    :aria-hidden="title ? undefined : true"
    :focusable="title ? undefined : 'false'"
    v-bind="$attrs"
  >
    <title v-if="title" :id="titleId">{{ title }}</title>
    <path :d="iconPaths[name][filled ? 'fill' : 'line']" />
  </svg>
</template>
