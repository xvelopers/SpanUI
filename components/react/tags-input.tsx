"use client"

import { XIcon } from "./icons"

import * as React from "react"

const css = /* CSS */ `
.ui-tags-input {
  width: min(100%, 300px);
  min-width: 0;
  position: relative;
  font-size: 14px;
  line-height: 20px;
  color: var(--foreground, light-dark(#0a0a0a, #fafafa));
}
.ui-tags-input > div {
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  padding: 4px 8px;
  min-height: 36px;
  border: 1px solid var(--input, var(--border, light-dark(#e5e5e5, #ffffff1a)));
  border-radius: calc(var(--radius, 0.625rem) * 0.8);
  box-shadow: 0 1px 3px #0001;
  background: light-dark(transparent, #ffffff0d);
}
.ui-tags-input > div:focus-within {
  outline: 2px solid var(--ring, #a1a1a1);
  outline-offset: 1px;
}
.ui-tags-input span {
  display: flex;
  align-items: center;
  gap: 5px;
  max-width: 100%;
  overflow-wrap: anywhere;
  padding-inline: 8px 4px;
  box-sizing: border-box;
  border-radius: calc(var(--radius, 0.625rem) * 0.8);
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-tags-input input {
  box-sizing: border-box;
  flex: 1 1 155px;
  min-width: 0;
  max-width: 100%;
  height: 20px;
  padding: 0 4px;
  font: inherit;
  color: inherit;
  outline: none;
  border: none;
  background: none;
}
.ui-tags-input input::placeholder {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-tags-input button {
  display: grid;
  place-items: center;
  cursor: pointer;
  background: none;
  color: inherit;
  border: 0;
  padding: 0;
  min-width: 18px;
  height: 20px;
}
.ui-tags-input button:hover {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-tags-input [role="listbox"] {
  position: absolute;
  inset-inline: 0;
  top: 100%;
  z-index: 5;
  list-style: none;
  padding: 4px;
  margin: 4px 0;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: var(--radius, 0.625rem);
  box-shadow: 0 3px 8px #0002;
  background: var(--background, light-dark(white, #0a0a0a));
  max-height: 160px;
  overflow: auto;
}
.ui-tags-input li {
  padding: 5px 8px;
  border-radius: calc(var(--radius, 0.625rem) * 0.6);
  cursor: pointer;
}
.ui-tags-input li:is(:hover, [aria-selected="true"]) {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-tags-input:has(input:disabled) {
  opacity: 0.5;
}
@media (prefers-reduced-motion: no-preference) {
  .ui-tags-input span,
  .ui-tags-input ul {
    animation: ui-tag-enter 0.15s ease-out;
  }
  @keyframes ui-tag-enter {
    from {
      opacity: 0;
      transform: scale(0.94);
    }
  }
}
`

type Options = {
  label?: string
  name?: string
  placeholder?: string
  disabled?: boolean
  max?: number
  suggestions?: string[]
}
function tagControl(
  props: Options,
  values: string[],
  query: string,
  active: number,
  search: (s: string) => void,
  highlight: (i: number) => void,
  update: (v: string[]) => void
) {
  const limit = props.max ?? Infinity
  const seen = new Set(values.map((v) => v.toLowerCase()))
  const options =
    values.length >= limit
      ? []
      : (props.suggestions
          ?.filter(
            (v) =>
              !seen.has(v.toLowerCase()) &&
              v.toLowerCase().includes(query.toLowerCase())
          )
          .slice(0, 5) ?? [])
  const open = active >= 0 && options.length > 0
  function remove(index: number) {
    update(values.filter((_, i) => i !== index))
    highlight(-1)
  }
  function input(s: string) {
    search(s)
    highlight(0)
  }
  function add(text: string) {
    const next = [...values]
    const added = new Set(seen)
    for (const raw of text.split(/[,\r\n]/)) {
      const tag = raw.trim()
      if (!tag || added.has(tag.toLowerCase()) || next.length >= limit) continue
      added.add(tag.toLowerCase())
      next.push(tag)
    }
    if (next.length > values.length) update(next)
    input("")
  }
  function key(e: KeyboardEvent) {
    if (e.isComposing) return
    if (e.key === "Backspace" && !query && values.length)
      remove(values.length - 1)
    else if (e.key === "Escape") highlight(-1)
    else if (options.length && (e.key === "ArrowUp" || e.key === "ArrowDown"))
      highlight(
        active < 0
          ? 0
          : (active + (e.key === "ArrowDown" ? 1 : -1) + options.length) %
              options.length
      )
    else if (e.key === "Enter" && open) add(options[active] ?? query)
    else if (e.key === "," || (e.key === "Enter" && query.trim())) add(query)
    else return
    e.preventDefault()
  }
  function paste(e: ClipboardEvent) {
    const text = e.clipboardData?.getData("text") ?? ""
    if (/[,\r\n]/.test(text)) {
      e.preventDefault()
      add(query + text)
    }
  }
  return { options, open, input, add, key, remove, paste }
}

export function TagsInput({
  value,
  defaultValue = [],
  onValueChange,
  ...props
}: Options & {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (values: string[]) => void
}) {
  const [local, set] = React.useState(defaultValue)
  const values = value ?? local
  const [query, search] = React.useState("")
  const [active, highlight] = React.useState(-1)
  const id = React.useId()
  const tags = tagControl(
    props,
    values,
    query,
    active,
    search,
    highlight,
    (next) => {
      if (!value) set(next)
      onValueChange?.(next)
    }
  )
  return (
    <>
      <style href="native-tags-input" precedence="components">
        {css}
      </style>
      <div className="ui-tags-input" data-slot="tags-input">
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget)
              e.currentTarget
                .querySelector<HTMLInputElement>("input:not([type=hidden])")
                ?.focus()
          }}
        >
          {values.map((item, i) => (
            <span key={item}>
              {item}
              <button
                type="button"
                disabled={props.disabled}
                aria-label={"Remove " + item}
                onClick={() => tags.remove(i)}
              >
                <XIcon />
              </button>
              <input
                type="hidden"
                name={props.name}
                value={item}
                disabled={props.disabled}
              />
            </span>
          ))}
          <input
            aria-label={props.label ?? "Add a tag"}
            placeholder={props.placeholder}
            disabled={props.disabled}
            autoComplete="off"
            value={query}
            onChange={(e) => tags.input(e.target.value)}
            onKeyDown={(e) => tags.key(e.nativeEvent)}
            onPaste={(e) => tags.paste(e.nativeEvent)}
            onFocus={() => highlight(0)}
            onBlur={() => highlight(-1)}
            role={props.suggestions ? "combobox" : undefined}
            aria-expanded={props.suggestions ? tags.open : undefined}
            aria-controls={tags.open ? id : undefined}
            aria-activedescendant={tags.open ? id + active : undefined}
          />
        </div>
        {tags.open && (
          <ul id={id} role="listbox" aria-label="Suggestions">
            {tags.options.map((item, i) => (
              <li
                key={item}
                role="option"
                id={id + i}
                aria-selected={active === i}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => tags.add(item)}
              >
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
