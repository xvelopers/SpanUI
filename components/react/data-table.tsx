"use client"

import * as React from "react"

const css = /* CSS */ `
.ui-data-table {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  width: 100%;
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.ui-data-table > div {
  overflow: auto;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: var(--radius, 0.625rem);
}
.ui-data-table tr:has(:checked) {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-data-table footer {
  display: flex;
  align-items: center;
  justify-content: end;
  gap: 6px;
  flex-wrap: wrap;
}
.ui-data-table output {
  margin-inline-end: auto;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  font-size: 0.8rem;
}
.ui-data-table th button {
  height: 1.5rem;
  padding: 0;
}
.ui-data-table th button:after {
  content: "↕";
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-data-table [aria-sort="ascending"] button:after {
  content: "↑";
}
.ui-data-table [aria-sort="descending"] button:after {
  content: "↓";
}

`
function setup(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  const body = root.querySelector("tbody")!
  const filter = root.querySelector<HTMLInputElement>("input[type=search]")
  const output = root.querySelector("output")
  const prev = root.querySelector<HTMLButtonElement>("[data-prev]")
  const next = root.querySelector<HTMLButtonElement>("[data-next]")
  const all = root.querySelector<HTMLInputElement>("thead input[type=checkbox]")
  const size = Math.max(1, Number(root.dataset.pageSize) || 10)
  let page = 0
  let visible: HTMLTableRowElement[] = []
  function render() {
    const query = filter?.value.trim().toLowerCase() ?? ""
    const rows = Array.from(body.rows)
    const filtered = rows.filter((row) =>
      row.textContent?.toLowerCase().includes(query)
    )
    const count = Math.max(1, Math.ceil(filtered.length / size))
    page = Math.max(0, Math.min(page, count - 1))
    visible = filtered.slice(page * size, (page + 1) * size)
    for (const row of rows) row.hidden = !visible.includes(row)
    const checked = rows.filter((row) => row.querySelector("input:checked"))
    const onPage = visible.filter((row) => checked.includes(row)).length
    if (all) {
      all.checked = visible.length > 0 && onPage === visible.length
      all.indeterminate = onPage > 0 && !all.checked
      all.disabled = !visible.length
    }
    if (output && root.hasAttribute("data-selection-summary")) {
      output.value =
        filtered.filter((row) => checked.includes(row)).length +
        " of " +
        filtered.length +
        " row(s) selected."
    } else if (output)
      output.value = filtered.length
        ? (checked.length ? checked.length + " selected · " : "") +
          (page + 1) +
          " / " +
          count
        : "No results"
    if (prev) prev.disabled = page === 0
    if (next) next.disabled = page === count - 1
  }
  filter?.addEventListener(
    "input",
    () => {
      page = 0
      render()
    },
    { signal }
  )
  prev?.addEventListener(
    "click",
    () => {
      page--
      render()
    },
    { signal }
  )
  next?.addEventListener(
    "click",
    () => {
      page++
      render()
    },
    { signal }
  )
  root.addEventListener(
    "change",
    (event) => {
      if (all && event.target === all)
        for (const row of visible) {
          const checkbox = row.querySelector<HTMLInputElement>(
            "input[type=checkbox]"
          )
          if (checkbox && !checkbox.disabled) checkbox.checked = all.checked
        }
      render()
    },
    { signal }
  )
  const collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: "base",
  })
  root.querySelectorAll<HTMLTableCellElement>("th").forEach((header) => {
    header.querySelector("button")?.addEventListener(
      "click",
      () => {
        const asc = header.getAttribute("aria-sort") !== "ascending"
        root
          .querySelectorAll("[aria-sort]")
          .forEach((h) => h.removeAttribute("aria-sort"))
        header.setAttribute("aria-sort", asc ? "ascending" : "descending")
        const value = (row: HTMLTableRowElement) =>
          row.cells[header.cellIndex]?.textContent ?? ""
        const sorted = Array.from(body.rows).sort(
          (a, b) => collator.compare(value(a), value(b)) * (asc ? 1 : -1)
        )
        body.append(...sorted)
        page = 0
        render()
      },
      { signal }
    )
  })
  render()
  return () => controller.abort()
}
export function DataTable({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-data-table" precedence="components">
        {css}
      </style>
      <div
        {...props}
        className={`ui-data-table ${className}`}
        data-slot="data-table"
        ref={root}
      />
    </>
  )
}
