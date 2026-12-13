export function setupCommand(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  const field = root.querySelector("input")!
  const list = root.querySelector<HTMLElement>("[role=listbox]")!
  list.id ||= "list-" + Math.random().toString(36).slice(2)
  field.setAttribute("aria-controls", list.id)
  field.setAttribute("aria-expanded", "true")
  field.setAttribute("aria-autocomplete", "list")
  let serial = 0
  let items: HTMLElement[] = []
  let active: HTMLElement | undefined
  let lastValue: string | null = null

  function highlight(option?: HTMLElement) {
    const value = option?.dataset.value ?? option?.textContent ?? null
    if (active === option && lastValue === value) return
    if (active) active.dataset.active = "false"
    active = option
    lastValue = value
    if (active) {
      active.dataset.active = "true"
      field.setAttribute("aria-activedescendant", active.id)
      if (active.offsetTop < list.scrollTop) list.scrollTop = active.offsetTop
      if (
        active.offsetTop + active.offsetHeight >
        list.scrollTop + list.clientHeight
      )
        list.scrollTop =
          active.offsetTop + active.offsetHeight - list.clientHeight
    } else field.removeAttribute("aria-activedescendant")
    root.dispatchEvent(
      new CustomEvent("item-highlight", { bubbles: true, detail: value })
    )
  }
  function enabled(item: HTMLElement) {
    return !item.hidden && !item.matches(":disabled, [aria-disabled=true]")
  }
  const normalize = (value: string) =>
    value.toLowerCase().replace(/[-_\s]+/g, "")
  function filter(reset: boolean) {
    const term = normalize(field.value)
    for (const item of items) {
      const text = [
        item.dataset.value,
        item.textContent,
        item.dataset.keywords,
      ].join(" ")
      item.hidden =
        (!term && item.hasAttribute("data-search-only")) ||
        !normalize(text).includes(term)
    }
    const empty = Array.from(
      list.querySelectorAll<HTMLElement>("[data-empty]")
    ).find((el) => el.closest("[role=listbox]") === list)
    if (empty) empty.hidden = items.some((item) => !item.hidden)
    if (reset) list.scrollTop = 0
    highlight(
      !reset && active && items.includes(active) && enabled(active)
        ? active
        : items.find(enabled)
    )
  }
  function refresh() {
    items = Array.from(
      list.querySelectorAll<HTMLElement>("[role=option]")
    ).filter((item) => item.closest("[role=listbox]") === list)
    for (const item of items) item.id ||= list.id + "-" + serial++
    filter(false)
  }
  function optionFor(event: Event) {
    const item = (event.target as Element).closest<HTMLElement>("[role=option]")
    return item && items.includes(item) && enabled(item) ? item : undefined
  }
  list.addEventListener(
    "pointermove",
    (event) => {
      const item = optionFor(event)
      if (item) highlight(item)
    },
    { signal }
  )
  list.addEventListener(
    "mousedown",
    (event) => {
      if (optionFor(event)) event.preventDefault()
    },
    { signal }
  )
  list.addEventListener(
    "click",
    (event) => {
      const item = optionFor(event)
      if (!item) return
      for (const el of items)
        el.setAttribute("aria-selected", String(el === item))
      highlight(item)
      root.dispatchEvent(
        new CustomEvent("item-select", {
          bubbles: true,
          detail: item.dataset.value ?? item.textContent,
        })
      )
    },
    { signal }
  )
  field.addEventListener("input", () => filter(true), { signal })
  field.addEventListener(
    "keydown",
    (event) => {
      if (event.isComposing) return
      if (
        event.key === "Enter" &&
        active &&
        list.contains(active) &&
        enabled(active)
      ) {
        event.preventDefault()
        active.click()
        return
      }
      if (!["ArrowUp", "ArrowDown"].includes(event.key)) return
      event.preventDefault()
      const choices = items.filter(enabled)
      if (!choices.length) return
      const offset = event.key === "ArrowUp" ? -1 : 1
      const current = active ? choices.indexOf(active) : -1
      highlight(
        choices[
          current < 0
            ? offset < 0
              ? choices.length - 1
              : 0
            : (current + offset + choices.length) % choices.length
        ]
      )
    },
    { signal }
  )
  const observer = new MutationObserver(refresh)
  refresh()
  observer.observe(list, {
    subtree: true,
    childList: true,
    characterData: true,
    attributeFilter: [
      "role",
      "disabled",
      "aria-disabled",
      "data-keywords",
      "data-value",
      "data-search-only",
    ],
  })
  return () => {
    observer.disconnect()
    controller.abort()
  }
}
