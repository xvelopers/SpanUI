"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "./icons"

import * as React from "react"

const css = /* CSS */ `
.ui-range-calendar {
  box-sizing: border-box;
  width: min(100%, 490px);
  container-type: inline-size;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: calc(var(--radius, 0.625rem) * 0.8);
  padding: 12px;
  color: var(--foreground, light-dark(#0a0a0a, #fafafa));
  background: var(--background, light-dark(white, #0a0a0a));
  box-shadow:
    0 1px 3px #0001,
    0 1px 2px #0001;
  font-size: 14px;
  line-height: 20px;
}
.ui-range-calendar[data-single="true"] {
  width: min(100%, 250px);
}
.ui-range-calendar header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 24px;
  padding: 2px 4px;
  box-sizing: border-box;
  font-weight: 500;
  text-align: center;
}
.ui-range-calendar button {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  font: inherit;
  color: inherit;
  background: transparent;
  border: none;
  border-radius: calc(var(--radius, 0.625rem) * 0.8);
  cursor: pointer;
  padding: 0;
  width: 100%;
  height: 32px;
}
.ui-range-calendar header button {
  height: 28px;
  width: 28px;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  box-shadow: 0 1px 2px #0001;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  flex-shrink: 0;
}
.ui-range-calendar:dir(rtl) svg {
  transform: scaleX(-1);
}
.ui-range-calendar button:disabled {
  opacity: 0.3;
  cursor: default;
}
.ui-range-calendar button:enabled:hover,
.ui-range-calendar button[aria-current="date"],
.ui-range-calendar td[data-in="true"] {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-range-calendar button:focus-visible {
  outline: 2px solid var(--ring, #a1a1a1);
  outline-offset: 1px;
  position: relative;
  z-index: 1;
}
.ui-range-calendar [data-months] {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 16px;
}
.ui-range-calendar table {
  width: 100%;
  max-width: 224px;
  border-collapse: collapse;
  table-layout: fixed;
  font: inherit;
}
.ui-range-calendar tr {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  margin-top: 8px;
}
.ui-range-calendar thead tr {
  margin: 0;
}
.ui-range-calendar th {
  font-weight: 400;
  font-size: 12px;
  line-height: 19px;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-range-calendar td,
.ui-range-calendar th {
  padding: 0;
  text-align: center;
}
.ui-range-calendar td:first-child,
.ui-range-calendar td:has([data-edge="true"]) {
  border-start-start-radius: 8px;
  border-end-start-radius: 8px;
}
.ui-range-calendar td:last-child,
.ui-range-calendar td:has([data-edge="true"]) {
  border-start-end-radius: 8px;
  border-end-end-radius: 8px;
}
.ui-range-calendar td button[data-edge="true"],
.ui-range-calendar td button[data-edge="true"]:hover {
  background: var(--primary, light-dark(#171717, #e5e5e5));
  color: var(--primary-foreground, light-dark(white, #171717));
  font-weight: 500;
}
.ui-range-calendar td[data-in="true"] button:not([data-edge="true"]):hover {
  background: color-mix(
    in srgb,
    var(--foreground, light-dark(#0a0a0a, #fafafa)) 8%,
    transparent
  );
}
@container (max-width:455px) {
  .ui-range-calendar table + table,
  .ui-range-calendar header span + span {
    display: none;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .ui-range-calendar button {
    transition:
      background 0.12s,
      color 0.12s;
  }
  .ui-range-calendar table {
    animation: ui-month 0.15s ease-out;
  }
  @keyframes ui-month {
    from {
      opacity: 0.5;
      transform: translateY(3px);
    }
  }
}
`

type DateRange = { start: string; end: string }
type Options = {
  min?: string
  max?: string
  singleMonth?: boolean
  locale?: string
  name?: string
}
function date(iso: string) {
  return new Date(iso + "T12:00:00")
}
function iso(d: Date) {
  return [
    String(d.getFullYear()).padStart(4, "0"),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-")
}
function monthOf(s: string) {
  return s.slice(0, 7) + "-01"
}
function shift(s: string, n: number) {
  const d = date(s)
  d.setDate(d.getDate() + n)
  return iso(d)
}
function month(s: string, n: number) {
  const d = date(s)
  d.setMonth(d.getMonth() + n, 1)
  return iso(d)
}
function calendar(
  props: Options,
  value: DateRange,
  page: string,
  cursor: string,
  hover: string,
  select: (range: DateRange) => void,
  turn: (s: string) => void,
  focus: (s: string) => void,
  preview: (s: string) => void
) {
  const { locale = "en-US", min = "0001-01-01", max = "9999-12-31" } = props
  const today = iso(new Date())
  const format = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  })
  const full = new Intl.DateTimeFormat(locale, { dateStyle: "full" })
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "narrow" })
  const days = Array.from({ length: 7 }, (_, i) =>
    weekday.format(new Date(2023, 0, i + 1))
  )
  const clamp = (day: string) => (day < min ? min : day > max ? max : day)
  const pending = value.start && !value.end
  const range = [value.start, value.end || hover || value.start].sort()
  const months = Array.from({ length: props.singleMonth ? 1 : 2 }, (_, i) => {
    const first = month(page, i)
    const start = shift(first, -date(first).getDay())
    const end = shift(month(first, 1), -1)
    const weeks = Math.ceil((date(first).getDay() + date(end).getDate()) / 7)
    return {
      label: format.format(date(first)),
      weeks: Array.from({ length: weeks }, (_, w) =>
        Array.from({ length: 7 }, (_, j) => {
          const day = shift(start, w * 7 + j)
          const outside = day < first || day > end
          const disabled = outside || day < min || day > max
          const selected =
            !disabled && !!value.start && day >= range[0] && day <= range[1]
          return {
            day,
            disabled,
            outside,
            label: full.format(date(day)),
            number: date(day).getDate(),
            today: today === day,
            tab: !disabled && day === cursor ? 0 : -1,
            selected,
            edge: selected && (day === value.start || day === value.end),
          }
        })
      ),
    }
  })
  function choose(day: string) {
    focus(day)
    preview("")
    select(
      pending
        ? day < value.start
          ? { start: day, end: value.start }
          : { start: value.start, end: day }
        : { start: day, end: "" }
    )
  }
  function navigate(n: number) {
    const next = month(page, n)
    turn(next)
    focus(clamp(next))
    preview("")
  }
  function key(event: KeyboardEvent, day: string) {
    const button = event.target as HTMLButtonElement
    const root = button.closest(".ui-range-calendar")!
    const direction = getComputedStyle(button).direction === "rtl" ? -1 : 1
    const offset = date(day).getDay()
    const moves: Record<string, number> = {
      ArrowRight: direction,
      ArrowLeft: -direction,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -offset,
      End: 6 - offset,
    }
    let next = ""
    if (event.key === "PageUp" || event.key === "PageDown") {
      const dest = month(
        day,
        (event.key === "PageUp" ? -1 : 1) * (event.shiftKey ? 12 : 1)
      )
      next = shift(
        dest,
        Math.min(
          date(day).getDate(),
          date(shift(month(dest, 1), -1)).getDate()
        ) - 1
      )
    } else if (Object.hasOwn(moves, event.key))
      next = shift(day, moves[event.key])
    else return
    event.preventDefault()
    next = clamp(next)
    const find = () =>
      root.querySelector<HTMLButtonElement>('[data-day="' + next + '"]:enabled')
    if (!find()?.offsetWidth) turn(monthOf(next))
    focus(next)
    preview(next)
    if (find()?.offsetWidth) find()?.focus()
    else requestAnimationFrame(() => find()?.focus())
  }
  return {
    months,
    days,
    choose,
    navigate,
    key,
    pending,
    prev: page <= monthOf(min),
    next: page >= monthOf(max),
  }
}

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
