"use client"

import * as React from "react"
import { CheckIcon, XIcon } from "./icons"
import { setupMultiSelect } from "../core/multi-select"
import css from "../styles/multi-select.css?raw"

type Item = {
  value: string
  label: string
  group?: string
  disabled?: boolean
  keywords?: string
}

export function MultiSelect<T extends Item = Item>({
  className = "",
  style,
  renderOption,
  renderChip,
  empty = "No results found.",
  items,
  label,
  name,
  form,
  placeholder,
  disabled,
  required,
  compact,
  max,
  value,
  defaultValue = [],
  onValueChange,
}: {
  items: T[]
  className?: string
  style?: React.CSSProperties
  renderOption?: (item: T, selected: boolean) => React.ReactNode
  renderChip?: (item: T) => React.ReactNode
  empty?: React.ReactNode
  label: string
  name?: string
  form?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  compact?: boolean
  max?: number
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (values: string[]) => void
}) {
  const root = React.useRef<HTMLDivElement>(null)
  const id = React.useId()
  const [local, setLocal] = React.useState(defaultValue)
  const values = value ?? local
  const selected = new Set(values)
  const limited = max !== undefined && values.length >= max
  const groups = Array.from(new Set(items.map((item) => item.group ?? "")))
  function sync(next: string[]) {
    if (value === undefined) setLocal(next)
  }
  function change(next: string[]) {
    sync(next)
    onValueChange?.(next)
  }
  function reset() {
    const next = (value ?? defaultValue).filter((key) =>
      items.some((item) => item.value === key)
    )
    sync(next)
    return next
  }
  const state = React.useRef({ values, change, sync, reset })
  React.useLayoutEffect(() => {
    state.current = { values, change, sync, reset }
  })
  React.useLayoutEffect(
    () => setupMultiSelect(root.current!, () => state.current),
    [form]
  )
  return (
    <>
      <style href="native-multi-select" precedence="components">
        {css}
      </style>
      <div
        ref={root}
        className={`ui-multi-select ${className}`}
        style={style}
        data-slot="multi-select"
      >
        <span id={id + "-status"} role="status">
          {values.length} {max !== undefined && `of ${max} `}selected
        </span>
        <div data-values="">
          {compact
            ? values.length > 0 && (
                <span data-chip="">{values.length} selected</span>
              )
            : values.map((value) => {
                const item = items.find((item) => item.value === value)
                const text = item?.label ?? value
                return (
                  <span data-chip="" key={value}>
                    <span>{item && renderChip ? renderChip(item) : text}</span>
                    <button
                      type="button"
                      disabled={disabled}
                      data-remove={value}
                      aria-label={"Remove " + text}
                    >
                      <XIcon />
                    </button>
                  </span>
                )
              })}
          <input
            role="combobox"
            aria-label={label}
            aria-controls={id}
            aria-expanded="false"
            aria-autocomplete="list"
            aria-required={required}
            aria-describedby={id + "-status"}
            autoComplete="off"
            disabled={disabled}
            placeholder={
              limited
                ? "Limit reached"
                : (placeholder ?? (values.length ? "" : "Search\u2026"))
            }
          />
        </div>
        {values.length > 0 && (
          <button type="button" disabled={disabled} aria-label="Clear all">
            <XIcon />
          </button>
        )}

        <div
          id={id}
          role="listbox"
          aria-label={label}
          aria-multiselectable="true"
          popover="manual"
        >
          {groups.map((group) => (
            <div
              key={group}
              data-group={group}
              role={group ? "group" : undefined}
              aria-label={group || undefined}
            >
              {group && <small aria-hidden="true">{group}</small>}
              {items
                .filter((item) => (item.group ?? "") === group)
                .map((item) => (
                  <div
                    role="option"
                    key={item.value}
                    id={id + "-option-" + encodeURIComponent(item.value)}
                    data-value={item.value}
                    data-label={item.label}
                    data-keywords={item.keywords}
                    aria-selected={selected.has(item.value)}
                    aria-disabled={
                      item.disabled || (limited && !selected.has(item.value))
                    }
                  >
                    <CheckIcon data-check="" />
                    {renderOption
                      ? renderOption(item, selected.has(item.value))
                      : item.label}
                  </div>
                ))}
            </div>
          ))}
          <div data-empty="" hidden>
            {empty}
          </div>
        </div>
        <select
          hidden
          multiple
          data-select-proxy=""
          name={name}
          form={form}
          disabled={disabled}
          required={required}
          value={values}
          onChange={(event) =>
            change(
              Array.from(event.target.selectedOptions, (option) => option.value)
            )
          }
        >
          {items.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
    </>
  )
}
