"use client"

import * as React from "react"
import { Combobox as ComboboxPrimitive } from "@base-ui/react"
import { cn } from "@workspace/ui/lib/utils" // Playlog: brand-aware merger

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@workspace/ui/components/input-group"
import { Icon } from "@workspace/ui/icons/icon" // Playlog: brand icon set

const Combobox = ComboboxPrimitive.Root

function ComboboxValue({ ...props }: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />
}

function ComboboxTrigger({
  className,
  children,
  ...props
}: ComboboxPrimitive.Trigger.Props) {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      // Playlog: icon-only button needs a name; callers can override it.
      aria-label="Show options"
      className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
      {...props}
    >
      {children}
      <Icon name="chevron-down" className="pointer-events-none size-4 text-muted-foreground" />
    </ComboboxPrimitive.Trigger>
  )
}

function ComboboxClear({ className, ...props }: ComboboxPrimitive.Clear.Props) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      render={<InputGroupButton variant="ghost" size="icon-xs" />}
      // Playlog: icon-only button needs a name; callers can override it.
      aria-label="Clear selection"
      className={cn(className)}
      {...props}
    >
      <Icon name="close" className="pointer-events-none" />
    </ComboboxPrimitive.Clear>
  )
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = true, // Playlog: the clear button shows only while there is a value (Base UI unmounts it otherwise).
  ...props
}: ComboboxPrimitive.Input.Props & {
  showTrigger?: boolean
  showClear?: boolean
}) {
  return (
    <InputGroup className={cn("w-auto", className)}>
      <ComboboxPrimitive.Input
        render={<InputGroupInput disabled={disabled} />}
        {...props}
      />
      <InputGroupAddon align="inline-end">
        {showClear && <ComboboxClear disabled={disabled} />}
        {showTrigger && (
          <InputGroupButton
            size="icon-xs"
            variant="ghost"
            render={<ComboboxTrigger />}
            data-slot="input-group-button"
            className="data-pressed:bg-transparent"
            disabled={disabled}
          />
        )}
      </InputGroupAddon>
      {children}
    </InputGroup>
  )
}

function ComboboxContent({
  className,
  side = "bottom",
  sideOffset = 4,
  align = "start",
  alignOffset = 0,
  anchor,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
  >) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50"
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          data-chips={!!anchor}
          className={cn(
            // Playlog: as the Select popup. surface-raised, radius 4, overlay shadow, no border, min width 144.
            // Playlog: fade only at --pl-duration-fast (no zoom or slide).
            "group/combobox-content relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-36 origin-(--transform-origin) overflow-hidden rounded-md bg-popover text-popover-foreground shadow-(--pl-shadow-overlay) duration-(--pl-duration-fast) ease-out data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
            className
          )}
          {...props}
        />
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  )
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={cn(
        "max-h-[min(--spacing(72),var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0",
        className
      )}
      {...props}
    />
  )
}

type ComboboxItemProps = ComboboxPrimitive.Item.Props & {
  // Playlog: "checkbox" is the multi-select row (Checkbox at the left, count and "Only" at the right), as TreeSelect rows.
  variant?: "default" | "checkbox"
  // Count shown at the right of a checkbox row; hover or focus swaps it for "Only".
  count?: React.ReactNode
  // Called by "Only". The caller sets the value to just this item. Without it, no "Only" shows.
  onOnly?: () => void
  onlyLabel?: string
}

function ComboboxItem({
  className,
  children,
  variant = "default",
  count,
  onOnly,
  onlyLabel = "Only",
  ...props
}: ComboboxItemProps) {
  if (variant === "checkbox") {
    return (
      <ComboboxPrimitive.Item
        data-slot="combobox-item"
        data-variant="checkbox"
        className={cn(
          // Playlog: checkbox row as TreeSelect rows. Height 36, radius 2, gap 10, 12 gutter; highlight accent.
          "group/row relative flex h-9 w-full shrink-0 cursor-default items-center gap-2.5 rounded-sm px-3 text-body-sm text-foreground outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-(--pl-opacity-disabled)",
          className
        )}
        {...props}
      >
        {/* Playlog: the row owns selection, so this box is only a picture of data-selected (same look as Checkbox). */}
        <span
          aria-hidden
          data-slot="combobox-item-checkbox"
          className="pointer-events-none flex size-4.5 shrink-0 items-center justify-center rounded-sm border-(length:--pl-checkbox-border-width) border-input bg-card text-transparent transition-colors duration-(--pl-duration-fast) ease-out group-data-[selected]/row:border-primary group-data-[selected]/row:bg-primary group-data-[selected]/row:text-primary-foreground"
        >
          <Icon name="check" className="size-3.5" />
        </span>
        <span className="min-w-0 flex-1 truncate">{children}</span>
        {(count !== undefined || onOnly) && (
          <span className="relative flex h-full shrink-0 items-center justify-end">
            {count !== undefined && (
              <span
                className={cn(
                  "pointer-events-none text-body-sm text-muted-foreground tabular-nums",
                  onOnly && "group-data-[highlighted]/row:opacity-0"
                )}
              >
                {count}
              </span>
            )}
            {onOnly && (
              <button
                type="button"
                tabIndex={-1}
                aria-label={`${onlyLabel} ${typeof children === "string" ? children : ""}`.trim()}
                // Playlog: stop the row from toggling when "Only" is pressed.
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  onOnly()
                }}
                className="absolute right-0 hidden cursor-pointer rounded-xs px-1 text-body-sm font-semibold text-ink-heading group-data-[highlighted]/row:block hover:underline"
              >
                {onlyLabel}
              </button>
            )}
          </span>
        )}
      </ComboboxPrimitive.Item>
    )
  }
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      className={cn(
        // Playlog: as the Select item. Height 32, radius 2, body-sm; highlight accent; selected surface-selected + ink-heading.
        "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-body-sm text-foreground outline-hidden select-none data-selected:bg-surface-selected data-selected:text-ink-heading data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-(--pl-opacity-disabled) [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ComboboxPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center" />
        }
      >
        <Icon name="check" className="pointer-events-none" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  )
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
  return (
    <ComboboxPrimitive.Group
      data-slot="combobox-group"
      className={cn(className)}
      {...props}
    />
  )
}

function ComboboxLabel({
  className,
  ...props
}: ComboboxPrimitive.GroupLabel.Props) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={cn("px-2 py-1.5 text-caption text-muted-foreground", className)}
      {...props}
    />
  )
}

function ComboboxCollection({ ...props }: ComboboxPrimitive.Collection.Props) {
  return (
    <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />
  )
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn(
        // Playlog: "No results" 14/20 muted-foreground, centred, padding 8 12.
        "hidden w-full justify-center px-3 py-2 text-center text-body-sm text-muted-foreground group-data-empty/combobox-content:flex",
        className
      )}
      {...props}
    />
  )
}

function ComboboxSeparator({
  className,
  ...props
}: ComboboxPrimitive.Separator.Props) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={cn("-mx-1 my-1 h-(--pl-border-width) bg-border", className)}
      {...props}
    />
  )
}

function ComboboxChips({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips> &
  ComboboxPrimitive.Chips.Props) {
  return (
    <ComboboxPrimitive.Chips
      data-slot="combobox-chips"
      className={cn(
        // Playlog: looks like Input (min height 40, card fill, 1px --input border, radius 4); chips 4 apart, padding 8 8.
        "flex min-h-10 flex-wrap items-center gap-1 rounded-md border-(length:--pl-border-width) border-input bg-card px-3 py-2 text-body-sm transition-colors duration-(--pl-duration-fast) ease-out hover:border-foreground has-data-[slot=combobox-chip]:px-2",
        "focus-within:outline-(length:--pl-focus-ring-width) focus-within:outline-offset-(--pl-focus-ring-offset) focus-within:outline-solid focus-within:outline-ring has-aria-invalid:border-danger-text",
        className
      )}
      {...props}
    />
  )
}

function ComboboxChip({
  className,
  children,
  showRemove = true,
  ...props
}: ComboboxPrimitive.Chip.Props & {
  showRemove?: boolean
}) {
  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      className={cn(
        // Playlog: chip as Badge neutral. Height 22, radius 2, muted fill, 1px border, 12/16 semibold, gap 4.
        "flex h-5.5 w-fit items-center justify-center gap-1 rounded-sm border-(length:--pl-border-width) border-border bg-muted px-2 text-caption font-semibold whitespace-nowrap text-foreground has-disabled:pointer-events-none has-disabled:opacity-(--pl-opacity-disabled) has-data-[slot=combobox-chip-remove]:pr-1",
        className
      )}
      {...props}
    >
      {children}
      {showRemove && (
        <ComboboxPrimitive.ChipRemove
          // Playlog: 16px remove button with a 12px close glyph; muted until hovered.
          className="flex size-4 items-center justify-center rounded-sm text-muted-foreground transition-colors duration-(--pl-duration-fast) ease-out hover:text-foreground outline-none focus-visible:outline-(length:--pl-focus-ring-width) focus-visible:outline-offset-(--pl-focus-ring-offset) focus-visible:outline-solid focus-visible:outline-ring"
          data-slot="combobox-chip-remove"
        >
          <Icon name="close" className="pointer-events-none size-3" />
        </ComboboxPrimitive.ChipRemove>
      )}
    </ComboboxPrimitive.Chip>
  )
}

function ComboboxChipsInput({
  className,
  ...props
}: ComboboxPrimitive.Input.Props) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chip-input"
      className={cn("min-w-16 flex-1 bg-transparent text-body-sm text-foreground outline-none placeholder:text-muted-foreground", className)}
      {...props}
    />
  )
}

function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null)
}

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
}
