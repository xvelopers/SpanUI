"use client"

import * as React from "react"
import { setupCombobox } from "../core/combobox"

const css = /* CSS */ `
.ui-combobox {
  --cb-muted: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  --cb-ring: var(--ring, var(--cb-muted));
  position: relative;
  box-sizing: border-box;
  width: min(14.8125rem, 100%);
  min-width: 0;
  font-size: .875rem;
  line-height: 1.25rem;
  border-radius: var(--radius, .625rem);
  border: 1px solid var(--input, light-dark(#e5e5e5, #ffffff26));
  background: light-dark(transparent, #ffffff0b);
}
.ui-combobox:focus-within {
  border-color: var(--cb-ring);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--cb-ring) 25%, transparent);
}
.ui-combobox:has(input[aria-invalid=true]) {
  --cb-ring: var(--destructive, light-dark(#dc2626, #f87171));
  border-color: var(--cb-ring);
}
.ui-combobox:has(input:disabled), .ui-combobox [role=option][aria-disabled=true] {
  opacity: .5;
  cursor: not-allowed;
}
.ui-combobox input[role=combobox] {
  display:block;
  box-sizing:border-box;
  width:100%;
  height:30px;
  padding-block:4px;
  padding-inline:10px 32px;
  border:0;
  outline:0;
  border-radius:inherit;
  font:inherit;
  color:inherit;
  background:transparent;
}
.ui-combobox input:disabled {cursor:inherit}
.ui-combobox input::placeholder {color:var(--cb-muted)}
.ui-combobox::after {
  content:"";
  position:absolute;
  pointer-events:none;
  inset-inline-end:12px;
  top:50%;
  width:6px;
  height:6px;
  border:solid var(--cb-muted);
  border-width:0 1.5px 1.5px 0;
  transform:translateY(-70%) rotate(45deg);
}
.ui-combobox [data-prefix] {
  position:absolute;
  inset-inline-start:10px;
  top:50%;
  transform:translateY(-50%);
  display:flex;
  color:var(--cb-muted);
  pointer-events:none;
}
.ui-combobox [data-prefix] ~ input {padding-inline-start:34px}
.ui-combobox [role=listbox] {
  position:fixed;
  inset:auto;
  box-sizing:border-box;
  max-width:calc(100vw - 12px);
  max-height:min(var(--listbox-height, 100dvh),var(--combobox-height,14rem));
  margin:0;
  padding:4px;
  border:none;
  border-radius:var(--radius,.625rem);
  background:var(--popover,light-dark(white,#171717));
  color:var(--popover-foreground,light-dark(#171717,#fafafa));
  box-shadow:0 0 0 1px #8883,0 4px 12px #0002;
  overflow:auto;
  overscroll-behavior:contain;
  overflow-wrap:anywhere;
}
.ui-combobox [role=option] {
  position:relative;
  cursor:default;
  border-radius:calc(var(--radius,.625rem)*.65);
  padding-block:6px;
  padding-inline:8px 30px;
  user-select:none;
}
.ui-combobox [role=option][data-active=true] {
  background:var(--muted,light-dark(#f5f5f5,#262626));
}
.ui-combobox [role=option][aria-selected=true]::after {
  content:"";
  position:absolute;
  inset-inline-end:12px;
  top:50%;
  width:5px;
  height:9px;
  transform:translateY(-60%) rotate(45deg);
  border:solid currentColor;
  border-width:0 1.5px 1.5px 0;
}
.ui-combobox [data-group] > small {
  display:block;
  color:var(--cb-muted);
  padding:4px 8px;
  font-size:.75rem;
  font-weight:500;
}
.ui-combobox [data-empty] {
  text-align:center;
  padding:12px;
  color:var(--cb-muted);
}
.ui-combobox kbd { float:inline-end;color:var(--cb-muted);font-size:.75rem }
@media (prefers-reduced-motion:no-preference) {
  .ui-combobox [role=listbox]:popover-open {transition:opacity 120ms ease-out}
  @starting-style {
    .ui-combobox [role=listbox]:popover-open {opacity:0}
  }
}
`

type Item = {
  value: string
  label: string
  disabled?: boolean
  keywords?: string
}
export function Combobox<T extends Item = Item>({
  className = "",
  items,
  label = "Search",
  placeholder = "Search…",
  renderOption,
  onItemSelect,
  empty = "No results found.",
  children,
  ...props
}: React.ComponentPropsWithoutRef<"div"> & {
  items?: T[]
  label?: string
  placeholder?: string
  renderOption?: (item: T) => React.ReactNode
  onItemSelect?: (value: string) => void
  empty?: React.ReactNode
}) {
  const root = React.useRef<HTMLDivElement>(null)
  const generated = items !== undefined || children == null
  React.useEffect(() => setupCombobox(root.current!), [generated])
  React.useEffect(() => {
    if (!onItemSelect) return
    const node = root.current!
    const select = (e: Event) => onItemSelect((e as CustomEvent<string>).detail)
    node.addEventListener("item-select", select)
    return () => node.removeEventListener("item-select", select)
  }, [onItemSelect])
  return (
    <>
      <style href="native-combobox" precedence="components">
        {css}
      </style>
      <div
        {...props}
        className={`ui-combobox ${className}`}
        data-slot="combobox"
        ref={root}
      >
        {children ?? (
          <input
            role="combobox"
            autoComplete="off"
            aria-label={label}
            placeholder={placeholder}
          />
        )}
        {generated && (
          <div role="listbox" aria-label={label} popover="auto">
            {items?.map((item) => (
              <div
                key={item.value}
                role="option"
                data-value={item.value}
                data-label={item.label}
                data-keywords={item.keywords}
                aria-disabled={item.disabled}
              >
                {renderOption ? renderOption(item) : item.label}
              </div>
            ))}
            <div data-empty="" hidden>
              {empty}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
