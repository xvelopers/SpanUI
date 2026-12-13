"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "./icons"

import * as React from "react"
import css from "../styles/range-calendar.css?raw"
import {
  type DateRange,
  type Options,
  iso,
  monthOf,
  calendar,
} from "../core/range-calendar"

export function RangeCalendar({
  value,
  defaultValue = { start: "", end: "" },
  onValueChange,
  ...props
}: Options & {
  value?: DateRange
  defaultValue?: DateRange
  onValueChange?: (value: DateRange) => void
}) {
  const [local, set] = React.useState(defaultValue)
  const range = value ?? local
  const initial = range.start || iso(new Date())
  const [cursor, focus] = React.useState(
    initial < (props.min ?? "")
      ? props.min!
      : initial > (props.max ?? "9999-12-31")
        ? props.max!
        : initial
  )
  const [page, turn] = React.useState(monthOf(cursor))
  const [hover, preview] = React.useState("")
  const cal = calendar(
    props,
    range,
    page,
    cursor,
    hover,
    (next) => {
      if (!value) set(next)
      onValueChange?.(next)
    },
    turn,
    focus,
    preview
  )
  return (
    <>
      <style href="native-range-calendar" precedence="components">
        {css}
      </style>
      <div
        className="ui-range-calendar"
        data-slot="range-calendar"
        data-single={!!props.singleMonth}
        role="group"
        aria-label="Date range"
      >
        <header>
          <button
            type="button"
            aria-label="Previous month"
            disabled={cal.prev}
            onClick={() => cal.navigate(-1)}
          >
            <ChevronLeftIcon />
          </button>
          <div aria-live="polite">
            {cal.months.map((m, i) => (
              <span key={m.label}>
                {i ? " - " : ""}
                {m.label}
              </span>
            ))}
          </div>
          <button
            type="button"
            aria-label="Next month"
            disabled={cal.next}
            onClick={() => cal.navigate(1)}
          >
            <ChevronRightIcon />
          </button>
        </header>
        <div data-months="" onPointerLeave={() => preview("")}>
          {cal.months.map((m) => (
            <table
              key={m.label}
              aria-label={m.label}
              role="grid"
              aria-multiselectable="true"
            >
              <thead>
                <tr>
                  {cal.days.map((d, i) => (
                    <th key={i} scope="col">
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {m.weeks.map((week) => (
                  <tr key={week[0].day}>
                    {week.map((cell) => (
                      <td
                        key={cell.day}
                        data-in={cell.selected}
                        aria-selected={cal.pending ? cell.edge : cell.selected}
                      >
                        <button
                          type="button"
                          data-day={cell.day}
                          data-edge={cell.edge}
                          aria-label={cell.label}
                          aria-current={
                            cell.today && !cell.outside ? "date" : undefined
                          }
                          disabled={cell.disabled}
                          tabIndex={cell.tab}
                          onClick={() => cal.choose(cell.day)}
                          onPointerEnter={() => {
                            if (!cell.disabled && cal.pending) preview(cell.day)
                          }}
                          onKeyDown={(e) => cal.key(e.nativeEvent, cell.day)}
                        >
                          {cell.number}
                        </button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          ))}
        </div>
        {props.name && (
          <>
            <input
              type="hidden"
              name={props.name + "-start"}
              value={range.start}
            />
            <input type="hidden" name={props.name + "-end"} value={range.end} />
          </>
        )}
      </div>
    </>
  )
}
