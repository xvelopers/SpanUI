"use client"

import { XIcon } from "./icons"

import * as React from "react"
import css from "../styles/tags-input.css?raw"
import { type Options, tagControl } from "../core/tags-input"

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
