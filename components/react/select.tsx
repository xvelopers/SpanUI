"use client"

import { ChevronDownIcon } from "./icons"

import * as React from "react"
import css from "../styles/select.css?raw"
import { type Item, openMenu, onKey } from "../core/select"

type Props = Omit<
  React.ComponentProps<"button">,
  "value" | "defaultValue" | "onChange" | "children"
> & {
  required?: boolean
  items: Item[]
  alignItemWithTrigger?: boolean
  label?: string
  value?: string
  defaultValue?: string
  placeholder?: string
  onValueChange?: (value: string) => void
  size?: "default" | "sm"
}
export function Select({
  items,
  label,
  alignItemWithTrigger = true,
  value,
  defaultValue = "",
  placeholder = "Select…",
  onValueChange,
  name,
  required,
  size = "default",
  disabled,
  className = "",
  ...props
}: Props) {
  const [local, setLocal] = React.useState(defaultValue)
  const selected = value ?? local
  const menu = React.useRef<HTMLDivElement>(null)
  const id = React.useId()
  const proxy = React.useRef<HTMLSelectElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const [invalid, setInvalid] = React.useState(false)
  React.useLayoutEffect(() => {
    const field = proxy.current
    if (!field || value !== undefined) return
    const sync = () => setLocal(field.value)
    field.addEventListener("spanui-sync", sync)
    return () => field.removeEventListener("spanui-sync", sync)
  }, [name, required, value])
  React.useEffect(() => {
    const form = trigger.current?.form
    if (!form) return
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented) return
        setInvalid(false)
        if (
          proxy.current?.name &&
          proxy.current.closest("form[data-spanui-form]")
        )
          return
        if (value === undefined) setLocal(defaultValue)
        if (proxy.current) proxy.current.value = value ?? defaultValue
      })
    }
    form.addEventListener("reset", reset)
    return () => form.removeEventListener("reset", reset)
  }, [props.form, defaultValue, value])
  React.useEffect(() => {
    if (selected) setInvalid(false)
  }, [selected])
  return (
    <>
      <style href="native-select" precedence="components">
        {css}
      </style>
      <button
        ref={trigger}
        aria-required={required}
        aria-invalid={invalid || undefined}
        {...props}
        type="button"
        className={`ui-select ${className}`}
        role="combobox"
        data-slot="select-trigger"
        data-placeholder={!selected || undefined}
        data-size={size}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded="false"
        aria-controls={id}
        popoverTarget={id}
        onClick={(event) => {
          event.preventDefault()
          openMenu(event.currentTarget, menu.current!)
        }}
        onKeyDown={(event) =>
          onKey(event.nativeEvent, event.currentTarget, menu.current!)
        }
      >
        <span>
          {items.find((i) => i.value === selected)?.label ?? placeholder}
        </span>
        <ChevronDownIcon />
      </button>
      <div
        id={id}
        ref={menu}
        className="ui-select-menu"
        data-align-item={alignItemWithTrigger}
        data-slot="select-content"
        popover="auto"
        role="listbox"
        aria-label={label ?? props["aria-label"]}
      >
        {label && <small>{label}</small>}
        {items.map((i, index) => (
          <React.Fragment key={i.value}>
            {i.group && items[index - 1]?.group !== i.group && (
              <small>{i.group}</small>
            )}
            <div
              key={i.value}
              role="option"
              tabIndex={-1}
              aria-selected={i.value === selected}
              aria-disabled={i.disabled}
              onPointerMove={(event) => {
                if (!i.disabled && event.pointerType === "mouse")
                  event.currentTarget.focus({ preventScroll: true })
              }}
              onClick={() => {
                if (i.disabled) return
                menu.current?.hidePopover()
                if (proxy.current && i.value !== selected) {
                  proxy.current.value = i.value
                  proxy.current.dispatchEvent(
                    new Event("input", { bubbles: true })
                  )
                }
                if (value === undefined) setLocal(i.value)
                if (i.value !== selected) onValueChange?.(i.value)
              }}
            >
              {i.label}
            </div>
          </React.Fragment>
        ))}
      </div>
      {(name || required) && (
        <select
          data-select-proxy=""
          hidden
          ref={proxy}
          tabIndex={-1}
          name={name}
          form={props.form}
          disabled={disabled}
          required={required}
          value={selected}
          onInvalid={(event) => {
            event.preventDefault()
            setInvalid(true)
            trigger.current?.focus()
          }}
          onChange={(event) => {
            if (value === undefined) setLocal(event.target.value)
            onValueChange?.(event.target.value)
          }}
        >
          <option value=""></option>
          {items
            .filter((item) => item.value)
            .map((item) => (
              <option
                key={item.value}
                value={item.value}
                disabled={item.disabled}
              >
                {item.label}
              </option>
            ))}
        </select>
      )}
    </>
  )
}
