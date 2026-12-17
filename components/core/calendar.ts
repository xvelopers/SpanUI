import { onKey, openMenu } from "./select"

export function setup(root: HTMLDivElement) {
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
  function dropdown(
    unit: "month" | "year",
    selected: number,
    values: { value: number; label: string }[],
    choose: (value: number) => void
  ) {
    const wrapper = document.createElement("span")
    wrapper.className = "ui-calendar-select"
    const trigger = document.createElement("button")
    trigger.type = "button"
    trigger.className = "ui-select"
    trigger.dataset.size = "sm"
    trigger.dataset.calendarUnit = unit
    trigger.role = "combobox"
    trigger.setAttribute("aria-label", unit === "month" ? "Month" : "Year")
    trigger.setAttribute("aria-haspopup", "listbox")
    trigger.setAttribute("aria-expanded", "false")
    const label = document.createElement("span")
    label.textContent = values.find((item) => item.value === selected)?.label ?? ""
    trigger.append(label)
    const chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg")
    chevron.setAttribute("aria-hidden", "true")
    chevron.setAttribute("width", "16")
    chevron.setAttribute("height", "16")
    chevron.setAttribute("viewBox", "0 0 24 24")
    chevron.setAttribute("fill", "none")
    chevron.setAttribute("stroke", "currentColor")
    chevron.setAttribute("stroke-width", "2")
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path")
    path.setAttribute("d", "m6 9 6 6 6-6")
    chevron.append(path)
    trigger.append(chevron)

    const menu = document.createElement("div")
    menu.className = "ui-select-menu"
    menu.setAttribute("role", "listbox")
    menu.setAttribute("aria-label", unit === "month" ? "Months" : "Years")
    menu.setAttribute("popover", "auto")
    menu.dataset.alignItem = "false"
    const id = `calendar-${unit}-${Math.random().toString(36).slice(2)}`
    menu.id = id
    trigger.setAttribute("aria-controls", id)
    trigger.popoverTargetElement = menu

    values.forEach(({ value, label: text }) => {
      const option = document.createElement("div")
      option.setAttribute("role", "option")
      option.tabIndex = -1
      option.dataset.value = String(value)
      option.textContent = text
      option.setAttribute("aria-selected", String(value === selected))
      option.addEventListener("pointermove", (event) => {
        if (event.pointerType === "mouse") option.focus({ preventScroll: true })
      })
      option.addEventListener("click", () => {
        menu.hidePopover()
        choose(value)
      })
      menu.append(option)
    })
    trigger.addEventListener("click", (event) => {
      event.preventDefault()
      openMenu(trigger, menu)
    })
    trigger.addEventListener("keydown", (event) => onKey(event, trigger, menu))
    wrapper.append(trigger, menu)
    return wrapper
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
      const year = first.getFullYear()
      const months = Array.from({ length: 12 }, (_, value) => ({
        value,
        label: new Date(year, value, 1).toLocaleDateString(locale, {
          month: "short",
        }),
      }))
      const years = Array.from({ length: 121 }, (_, index) => {
        const value = year - 100 + index
        return { value, label: String(value) }
      })
      const month = dropdown("month", first.getMonth(), months, (value) => {
        cursor = new Date(year, value, 1, 12)
        render()
        calendar.querySelector<HTMLButtonElement>('[data-calendar-unit="month"]')?.focus()
      })
      const yearSelect = dropdown("year", year, years, (value) => {
        cursor = new Date(value, first.getMonth(), 1, 12)
        render()
        calendar.querySelector<HTMLButtonElement>('[data-calendar-unit="year"]')?.focus()
      })
      caption.className = "ui-calendar-caption"
      caption.append(month, yearSelect)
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
    calendar
      .querySelectorAll<HTMLElement>(".ui-select-menu:popover-open")
      .forEach((menu) => menu.hidePopover())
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
