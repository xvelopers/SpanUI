"use client"

import * as React from "react"

const css = /* CSS */ `
.ui-calendar {
  --calendar-chevron: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  width: fit-content;
  max-width: 100%;
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.ui-calendar [data-calendar] {
  box-sizing: border-box;
  width: 214px;
  max-width: 100%;
  padding: 8px;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: var(--radius, 0.625rem);
  background: var(--background, light-dark(#fff, #0a0a0a));
  color: var(--foreground, light-dark(#000, #fafafa));
}
.ui-calendar header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 500;
  gap: 4px;
  margin-bottom: 16px;
}
.ui-calendar [data-days] {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  row-gap: 8px;
  justify-items: center;
  align-items: center;
}
.ui-calendar [data-days] > span {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  font-size: 0.8rem;
  margin-bottom: 2px;
}
.ui-calendar [data-calendar] button {
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  max-width: 100%;
  width: 1.75rem;
  height: 1.75rem;
  font: inherit;
  background: transparent;
  color: inherit;
  border: 1px solid transparent;
  border-radius: calc(var(--radius, 0.625rem) * 0.8);
}
.ui-calendar header button::before {
  content: "";
  width: 1rem;
  height: 1rem;
  background: currentColor;
  mask: var(--calendar-chevron) center / contain no-repeat;
  transform: rotate(90deg);
}
.ui-calendar header button:last-child::before {
  transform: rotate(-90deg);
}
.ui-calendar header button:dir(rtl)::before {
  scale: -1 1;
}
.ui-calendar [data-calendar] button:is(:hover, [aria-current="date"]) {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-calendar [data-calendar] button[data-outside="true"] {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-calendar [data-calendar] button:disabled {
  opacity: 0.4;
}
.ui-calendar [data-calendar] button[aria-pressed="true"] {
  background: var(--primary, light-dark(black, #e5e5e5));
  color: var(--primary-foreground, light-dark(#fafafa, #171717));
}

.ui-calendar header select {
  font: inherit;
  color: inherit;
  border: 0;
  background: transparent;
  cursor: pointer;
  border-radius: 6px;
  height: 28px;
}
.ui-calendar header select:hover {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-calendar header option {
  color: CanvasText;
  background: Canvas;
}

.ui-calendar[data-dropdown] header select {
  appearance: none;
  padding: 0 16px 0 4px;
  background-image:
    linear-gradient(
      45deg,
      transparent 50%,
      var(--muted-foreground, light-dark(#737373, #a1a1a1)) 50%
    ),
    linear-gradient(
      135deg,
      var(--muted-foreground, light-dark(#737373, #a1a1a1)) 50%,
      transparent 50%
    );
  background-size: 4px 4px;
  background-position:
    calc(100% - 6px) center,
    calc(100% - 2px) center;
  background-repeat: no-repeat;
}
`
function setup(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller

  const calendar = root.querySelector<HTMLElement>("[data-calendar]")!
  const input = root.querySelector<HTMLInputElement>("input")!
  const pad = (n: number) => String(n).padStart(2, "0")
  const key = (d: Date) =>
    d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate())
  const today = new Date()
  let cursor = input.value ? new Date(input.value + "T12:00") : today
  if (!Number.isFinite(cursor.getTime())) cursor = today
  const locale = root.lang || undefined
  function createButton(text: string, label: string, action: () => void) {
    const el = document.createElement("button")
    el.type = "button"
    el.textContent = text
    el.setAttribute("aria-label", label)
    el.onclick = action
    return el
  }

  const monthFormat = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  })
  const dayFormat = new Intl.DateTimeFormat(locale, { day: "numeric" })
  function shift(date: Date, days: number) {
    return new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate() + days,
      12
    )
  }
  function monthStart(date: Date) {
    const month = monthFormat.format(date)
    while (monthFormat.format(shift(date, -1)) === month) date = shift(date, -1)
    return date
  }
  function move(months: number) {
    cursor = monthStart(shift(monthStart(cursor), months < 0 ? -1 : 32))
    render(true)
  }
  function render(focus = false) {
    const first = monthStart(cursor)
    let length = 28
    while (
      monthFormat.format(shift(first, length)) === monthFormat.format(first)
    )
      length++
    const header = document.createElement("header")
    header.setAttribute("aria-live", "polite")
    const caption = document.createElement("span")
    if (root.hasAttribute("data-dropdown")) {
      for (const unit of ["month", "year"] as const) {
        const select = document.createElement("select")
        const year = first.getFullYear()
        const isMonth = unit === "month"
        select.setAttribute("aria-label", isMonth ? "Month" : "Year")
        const start = isMonth ? 0 : year - 100
        const end = isMonth ? 11 : year + 20
        for (let i = start; i <= end; i++) {
          const text = isMonth
            ? new Date(year, i, 1).toLocaleDateString(locale, {
                month: "short",
              })
            : String(i)
          select.add(new Option(text, String(i)))
        }
        select.value = String(isMonth ? first.getMonth() : year)
        select.onchange = () => {
          cursor = new Date(
            isMonth ? year : Number(select.value),
            isMonth ? Number(select.value) : first.getMonth(),
            1,
            12
          )
          render()
          calendar.querySelectorAll("select")[isMonth ? 0 : 1]?.focus()
        }
        caption.append(select)
      }
    } else caption.textContent = monthFormat.format(first)
    header.append(
      createButton("", "Previous month", () => move(-1)),
      caption,
      createButton("", "Next month", () => move(1))
    )
    const days = document.createElement("div")
    days.dataset.days = ""
    const weeks = root.hasAttribute("data-week-numbers")
    if (weeks) {
      days.style.gridTemplateColumns = "repeat(8,minmax(0,1fr))"
      days.append(document.createElement("span"))
    }
    for (let i = 0; i < 7; i++) {
      const day = document.createElement("span")
      day.textContent = new Date(2023, 0, 1 + i)
        .toLocaleDateString(locale, { weekday: "short" })
        .slice(0, 2)
      days.append(day)
    }
    const count = Math.ceil((first.getDay() + length) / 7) * 7
    for (let n = 0; n < count; n++) {
      const date = shift(first, n - first.getDay())
      if (weeks && n % 7 === 0) {
        const week = document.createElement("span")
        const jan1 = new Date(date.getFullYear(), 0, 1)
        week.textContent = String(
          1 +
            Math.floor(
              ((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
                Date.UTC(date.getFullYear(), 0, 1)) /
                86400000 +
                jan1.getDay()) /
                7
            )
        )
        days.append(week)
      }
      const value = key(date)
      const day = createButton(
        dayFormat.format(date),
        date.toLocaleDateString(locale, { dateStyle: "full" }),
        () => {
          input.value = value
          cursor = date
          input.dispatchEvent(new Event("input", { bubbles: true }))
          input.dispatchEvent(new Event("change", { bubbles: true }))

          render(true)
        }
      )
      day.tabIndex = value === key(cursor) ? 0 : -1
      day.disabled = !!(
        (root.dataset.min && value < root.dataset.min) ||
        (root.dataset.max && value > root.dataset.max)
      )
      day.setAttribute("aria-pressed", String(input.value === value))
      if (key(today) === value) day.setAttribute("aria-current", "date")
      day.dataset.outside = String(
        monthFormat.format(first) !== monthFormat.format(date)
      )
      day.dataset.date = value
      day.onkeydown = (event) => {
        const delta: Record<string, number> = {
          ArrowLeft: -1,
          ArrowRight: 1,
          ArrowUp: -7,
          ArrowDown: 7,
          Home: -date.getDay(),
          End: 6 - date.getDay(),
        }
        if (event.key === "PageUp" || event.key === "PageDown") {
          event.preventDefault()
          move(event.key === "PageUp" ? -1 : 1)
          return
        }
        if (!(event.key in delta)) return
        event.preventDefault()
        cursor = new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate() + delta[event.key],
          12
        )
        render(true)
      }
      days.append(day)
    }
    calendar.replaceChildren(header, days)
    const active =
      days.querySelector<HTMLButtonElement>('button[tabindex="0"]:enabled') ??
      days.querySelector<HTMLButtonElement>("button:enabled")
    if (active) active.tabIndex = 0
    if (focus) active?.focus({ preventScroll: true })
  }
  input.addEventListener(
    "change",
    () => {
      if (input.value && input.value !== key(cursor)) {
        const date = new Date(input.value + "T12:00")
        if (!Number.isNaN(date.getTime())) {
          cursor = date
          render()
        }
      }
    },
    { signal }
  )
  render()
  signal.addEventListener("abort", () => calendar.replaceChildren())
  return () => controller.abort()
}
export function Calendar({
  ref,
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => root.current!, [])
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-calendar" precedence="components">
        {css}
      </style>
      <div
        data-slot="calendar"
        {...props}
        className={`ui-calendar ${className}`}
        ref={root}
      />
    </>
  )
}
