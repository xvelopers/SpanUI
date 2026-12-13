"use client"

import * as React from "react"
import { setupCombobox } from "../core/combobox"
import css from "../styles/combobox.css?raw"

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
