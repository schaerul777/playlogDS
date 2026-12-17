import * as React from "react"

import { iconPaths, type IconName } from "@workspace/ui/icons/icon-data"

type IconProps = Omit<React.SVGProps<SVGSVGElement>, "name" | "children"> & {
  /** Glyph from the Playlog icon set. */
  name: IconName
  /** Solid drawing for the active or selected state. Defaults to the outline. */
  filled?: boolean
  /** Rendered width and height in px. Defaults to 20 (the UI icon size). Component CSS can override it. */
  size?: number
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  title?: string
}

// Playlog: the only icon source. Glyphs are Remix Icon (`-line` outline and `-fill` solid), filled paths on a 24px grid
// (see packages/tokens/icons/icon-data.ts and LICENSE-remixicon.md).
function Icon({
  name,
  filled = false,
  size = 20,
  className,
  title,
  ...props
}: IconProps) {
  const titleId = React.useId()
  const a11y = title
    ? { role: "img", "aria-labelledby": titleId }
    : { "aria-hidden": true as const, focusable: false as const }

  return (
    <svg
      data-slot="icon"
      data-icon-name={name}
      data-filled={filled ? "" : undefined}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      className={className}
      {...a11y}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path d={iconPaths[name][filled ? "fill" : "line"]} />
    </svg>
  )
}

export { Icon }
export type { IconName, IconProps }
