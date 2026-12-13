"use client"

import { ChevronDownIcon } from "./icons"

import * as React from "react"

const css = `
.ui-select {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  box-sizing: border-box;
  width: 12rem;
  max-width: 100%;
  height: 2rem;
  padding: 0 0.5rem 0 0.625rem;
  border: 1px solid var(--input, light-dark(#e5e5e5, #ffffff26));
  border-radius: var(--radius, 0.625rem);
  background: light-dark(transparent, #ffffff0b);
  color: inherit;
  font: inherit;
  font-size: 0.875rem;
  line-height: 1.25rem;
  text-align: start;
}
.ui-select span {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ui-select svg {
  flex: none;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-select[data-size="sm"] {
  height: 1.75rem;
  border-radius: calc(var(--radius, 0.625rem) * 0.8);
}
.ui-select:disabled,
.ui-select-menu [aria-disabled="true"] {
  opacity: 0.5;
  cursor: not-allowed;
}
.ui-select:focus-visible {
  outline: 0;
  border-color: var(--ring, light-dark(#a1a1a1, #737373));
  box-shadow: 0 0 0 3px
    color-mix(
      in oklab,
      var(--ring, light-dark(#a1a1a1, #737373)) 50%,
      transparent
    );
}
.ui-select[aria-invalid="true"] {
  border-color: var(--destructive, light-dark(#dc2626, #ff6467));
  box-shadow: 0 0 0 3px light-dark(#dc262633, #ff646766);
}
@media (forced-colors: active) {
  .ui-select:focus-visible {
    outline: 2px solid Highlight;
  }
}
.ui-select-menu {
  box-sizing: border-box;
  position: fixed;
  inset: auto;
  margin: 0;
  padding: 4px;
  max-height: min(20rem, 100dvh - 16px);
  overflow: auto;
  overscroll-behavior: contain;
  border: 0;
  border-radius: var(--radius, 0.625rem);
  background: var(--popover, light-dark(#fff, #171717));
  color: var(--popover-foreground, light-dark(#000, #fafafa));
  box-shadow:
    0 0 0 1px light-dark(#0000001a, #ffffff26),
    0 4px 6px -1px #0000001a,
    0 2px 4px -2px #0000001a;
  font: inherit;
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.ui-select-menu [role="option"] + small {
  margin-top: 4px;
  padding-top: 8px;
  border-top: 1px solid var(--border, light-dark(#e5e5e5, #ffffff26));
}
.ui-select-menu small {
  display: block;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  font-size: 0.75rem;
  line-height: 1rem;
  padding: 4px 6px;
}
.ui-select-menu [role="option"] {
  position: relative;
  cursor: default;
  padding: 4px 32px 4px 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  border-radius: calc(var(--radius, 0.625rem) * 0.8);
  outline: none;
  user-select: none;
}
.ui-select-menu [role="option"]:focus {
  background: var(--accent, light-dark(#f5f5f5, #262626));
  color: var(--accent-foreground, light-dark(#171717, #fafafa));
}
.ui-select-menu [aria-selected="true"]::after {
  content: "";
  position: absolute;
  inset-inline-end: 11px;
  top: 7px;
  width: 5px;
  height: 10px;
  border: solid currentColor;
  border-width: 0 1.5px 1.5px 0;
  transform: rotate(45deg);
}
@media (forced-colors: active) {
  .ui-select-menu,
  .ui-select-menu [role="option"]:focus {
    outline: 1px solid CanvasText;
  }
}

.ui-select[data-placeholder] span {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}

@media (prefers-reduced-motion: no-preference) {
  .ui-select-menu {
    opacity: 0;
    transform: translate(var(--shift-x, 0px), var(--shift-y, -6px)) scale(0.95);
    transform-origin: center top;
    transition:
      opacity 130ms ease-out,
      transform 150ms cubic-bezier(0.16, 1, 0.3, 1),
      display 150ms allow-discrete,
      overlay 150ms allow-discrete;
  }
  .ui-select-menu[data-side="top"] {
    --shift-y: 6px;
    transform-origin: center bottom;
  }
  .ui-select-menu[data-side="left"] {
    --shift-x: 6px;
    --shift-y: 0px;
    transform-origin: right center;
  }
  .ui-select-menu[data-side="right"] {
    --shift-x: -6px;
    --shift-y: 0px;
    transform-origin: left center;
  }
  .ui-select-menu[data-side="center"] {
    --shift-y: 0px;
  }
  .ui-select-menu:not(:popover-open) {
    pointer-events: none;
  }
  .ui-select-menu:popover-open {
    opacity: 1;
    transform: none;
  }
  @starting-style {
    .ui-select-menu:popover-open {
      opacity: 0;
      transform: translate(var(--shift-x, 0px), var(--shift-y, -6px))
        scale(0.95);
    }
  }
}
`
type Item = { group?: string; value: string; label: string; disabled?: boolean }

function options(menu: HTMLElement) {
  return Array.from(
    menu.querySelectorAll<HTMLElement>(
      "[role=option]:not([aria-disabled=true]):not([hidden])"
    )
  )
}

function openMenu(button: HTMLButtonElement, menu: HTMLElement, key = "") {
  if (menu.matches(":popover-open")) {
    if (!key) menu.hidePopover()
    return
  }
  const list = options(menu)
  if (!list.length || button.disabled) return
  const current =
    list.find((option) => option.getAttribute("aria-selected") === "true") ??
    list[0]
  const rect = button.getBoundingClientRect()
  menu.style.width = Math.min(innerWidth - 16, Math.max(rect.width, 144)) + "px"
  menu.showPopover()
  const position = () => {
    const r = button.getBoundingClientRect()
    menu.style.left =
      Math.max(8, Math.min(innerWidth - menu.offsetWidth - 8, r.left)) + "px"
    const fitsBelow = r.bottom + 4 + menu.offsetHeight <= innerHeight - 8
    const align = menu.dataset.alignItem !== "false"
    const top = align
      ? r.top + (r.height - current.offsetHeight) / 2 - current.offsetTop
      : fitsBelow
        ? r.bottom + 4
        : r.top - menu.offsetHeight - 4
    menu.dataset.side = align ? "center" : fitsBelow ? "bottom" : "top"
    menu.style.top =
      Math.max(8, Math.min(innerHeight - menu.offsetHeight - 8, top)) + "px"
    menu.style.transformOrigin =
      "center " + (r.top + r.height / 2 - menu.offsetTop) + "px"
  }
  position()
  button.setAttribute("aria-expanded", "true")
  current.focus({ preventScroll: true })
  const controller = new AbortController()
  const signal = controller.signal
  menu.addEventListener(
    "beforetoggle",
    () => {
      controller.abort()
      button.setAttribute("aria-expanded", "false")
      if (menu.contains(document.activeElement))
        button.focus({ preventScroll: true })
    },
    { once: true }
  )
  window.addEventListener("resize", position, { signal })
  document.addEventListener(
    "scroll",
    (event) => {
      if (!menu.contains(event.target as Node)) position()
    },
    { capture: true, signal }
  )
  let search = ""
  let last = 0
  function navigate(key: string) {
    const index = list.indexOf(document.activeElement as HTMLElement)
    let target: HTMLElement | undefined
    if (key === "ArrowDown") target = list[(index + 1) % list.length]
    else if (key === "ArrowUp")
      target = list[(index - 1 + list.length) % list.length]
    else if (key === "Home") target = list[0]
    else if (key === "End") target = list[list.length - 1]
    else if (key.length === 1) {
      const now = Date.now()
      search = (now - last < 600 ? search : "") + key.toLowerCase()
      last = now
      target = list.find((item) =>
        item.textContent?.trim().toLowerCase().startsWith(search)
      )
    }
    target?.focus({ preventScroll: true })
    const active = target ?? current
    const y = active.offsetTop
    if (y < menu.scrollTop) menu.scrollTop = y
    else if (y + active.offsetHeight > menu.scrollTop + menu.clientHeight)
      menu.scrollTop = y + active.offsetHeight - menu.clientHeight
  }
  navigate(key)
  menu.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Tab") {
        menu.hidePopover()
        return
      }
      if (
        event.key === "Escape" ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      )
        return
      event.preventDefault()
      if (event.key === "Enter" || event.key === " ")
        (event.target as HTMLElement).click()
      else navigate(event.key)
    },
    { signal }
  )
  menu.addEventListener(
    "focusout",
    (event) =>
      queueMicrotask(() => {
        if (
          menu.matches(":popover-open") &&
          event.relatedTarget !== button &&
          // A touch can move focus between options before activeElement updates.
          !(event.relatedTarget instanceof Node &&
            menu.contains(event.relatedTarget)) &&
          !menu.contains(document.activeElement)
        )
          menu.hidePopover()
      }),
    { signal }
  )
}

function onKey(
  event: KeyboardEvent,
  button: HTMLButtonElement,
  menu: HTMLElement
) {
  if (event.ctrlKey || event.metaKey || event.altKey) return
  if (
    ["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key) ||
    (event.key.length === 1 && event.key !== " ")
  ) {
    event.preventDefault()
    openMenu(button, menu, event.key)
  }
}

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
