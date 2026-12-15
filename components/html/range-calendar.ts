import { calendar, iso, monthOf } from "../core/range-calendar.ts"

export function mount(root: HTMLElement) {
  const [prev, next] = root.querySelectorAll<HTMLButtonElement>("header button")
  const [start, end] = root.querySelectorAll("input")
  const title = root.querySelector<HTMLElement>("[aria-live]")!
  const months = root.querySelector<HTMLElement>("[data-months]")!
  const initial = { start: start.value, end: end.value }
  let range = initial
  let cursor = range.start || iso(new Date())
  let page = monthOf(cursor)
  let hover = ""
  let model: ReturnType<typeof calendar>
  let renderedPage: string | undefined
  function select(selection: typeof initial) {
    range = selection
    start.value = range.start
    end.value = range.end
    root.dispatchEvent(new Event("change", { bubbles: true }))
  }
  function render() {
    model = calendar(
      {},
      range,
      page,
      cursor,
      hover,
      select,
      (day) => {
        page = day
      },
      (day) => {
        cursor = day
      },
      (day) => {
        hover = day
      }
    )
    prev.disabled = model.prev
    next.disabled = model.next
    const rebuild = page !== renderedPage
    if (rebuild) {
      title.replaceChildren()
      months.replaceChildren()
      renderedPage = page
    }
    model.months.forEach((month, i) => {
      if (rebuild) {
        const label = document.createElement("span")
        label.textContent = (i ? " – " : "") + month.label
        title.append(label)
        const table = document.createElement("table")
        table.ariaLabel = month.label
        table.role = "grid"
        table.setAttribute("aria-multiselectable", "true")
        const header = table.createTHead().insertRow()
        for (const day of model.days) {
          const th = document.createElement("th")
          th.scope = "col"
          th.textContent = day
          header.append(th)
        }
        const body = table.createTBody()
        for (const week of month.weeks) {
          const row = body.insertRow()
          for (const cell of week) {
            const button = document.createElement("button")
            button.type = "button"
            button.dataset.day = cell.day
            button.ariaLabel = cell.label
            button.disabled = cell.disabled
            if (cell.today && !cell.outside) button.ariaCurrent = "date"
            button.textContent = String(cell.number)
            row.insertCell().append(button)
          }
        }
        months.append(table)
      }
      const buttons = months.children[i].querySelectorAll("button")
      month.weeks.flat().forEach((cell, index) => {
        const button = buttons[index]
        button.tabIndex = cell.tab
        button.dataset.edge = String(cell.edge)
        button.parentElement!.dataset.in = String(cell.selected)
        button.parentElement!.ariaSelected = String(
          model.pending ? cell.edge : cell.selected
        )
      })
    })
  }
  prev.addEventListener("click", () => {
    model.navigate(-1)
    render()
  })
  next.addEventListener("click", () => {
    model.navigate(1)
    render()
  })
  months.addEventListener("click", (event) => {
    const day = (event.target as HTMLElement).dataset.day!
    if (!day) return
    model.choose(day)
    render()
  })
  months.addEventListener("keydown", (event) => {
    model.key(event, (event.target as HTMLElement).dataset.day!)
    if (event.defaultPrevented) render()
  })
  months.addEventListener("pointerover", (event) => {
    if (
      !model.pending ||
      !(event.target as HTMLElement).matches("button:enabled")
    )
      return
    hover = (event.target as HTMLElement).dataset.day!
    render()
  })
  months.addEventListener("pointerleave", () => {
    if (!hover) return
    hover = ""
    render()
  })
  render()
}
