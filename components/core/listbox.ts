export function setupListbox(
  root: HTMLDivElement,
  choose: (option: HTMLElement, field: HTMLInputElement) => void
) {
  const controller = new AbortController()
  const { signal } = controller
  const field =
    root.querySelector<HTMLInputElement>("input[role=combobox]") ??
    root.querySelector("input")!
  const list = root.querySelector<HTMLElement>("[role=listbox]")!
  const multiple = list.getAttribute("aria-multiselectable") === "true"
  list.id ||= "list-" + Math.random().toString(36).slice(2)
  list.popover ||= "auto"
  field.setAttribute("aria-controls", list.id)
  field.setAttribute("aria-expanded", "false")
  field.setAttribute("aria-autocomplete", "list")
  let serial = 0
  let query = ""
  let choices: HTMLElement[] = []
  let active: HTMLElement | undefined
  const open = () => list.matches(":popover-open")

  function position() {
    if (!open()) return
    const rect = root.getBoundingClientRect()
    const below = innerHeight - rect.bottom - 10
    const above = rect.top - 10
    list.style.width = rect.width + "px"
    const top = above > below && below < Math.min(list.scrollHeight, 224)
    list.dataset.side = top ? "top" : "bottom"
    list.style.setProperty(
      "--listbox-height",
      Math.max(0, top ? above : below) + "px"
    )
    list.style.left =
      Math.max(6, Math.min(innerWidth - list.offsetWidth - 6, rect.left)) + "px"
    list.style.top =
      (top ? rect.top - 4 - list.offsetHeight : rect.bottom + 4) + "px"
  }
  function highlight(item?: HTMLElement) {
    if (active && active !== item) delete active.dataset.active
    active = item
    if (!item) {
      field.removeAttribute("aria-activedescendant")
      return
    }
    item.dataset.active = "true"
    field.setAttribute("aria-activedescendant", item.id)
    if (item.offsetTop < list.scrollTop) list.scrollTop = item.offsetTop
    else if (
      item.offsetTop + item.offsetHeight >
      list.scrollTop + list.clientHeight
    )
      list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight
  }
  function closed() {
    field.setAttribute("aria-expanded", "false")
    if (multiple) field.value = ""
    highlight()
  }
  function close() {
    if (open()) list.hidePopover()
  }
  list.addEventListener(
    "beforetoggle",
    (event) => {
      if ((event as ToggleEvent).newState === "closed") closed()
    },
    { signal }
  )

  // Keep the search term separate from the selected label when reopening.
  function filter(text: string, reset = true) {
    if (field.matches(":disabled")) return close()
    query = text.trim().toLowerCase()
    choices = []
    let matches = 0
    const groups = new Set<HTMLElement>()
    for (const item of list.querySelectorAll<HTMLElement>("[role=option]")) {
      item.id ||= list.id + "-option-" + serial++
      const group = item.closest<HTMLElement>("[data-group]")
      const content = [
        item.dataset.label,
        item.dataset.value,
        item.dataset.keywords,
        item.textContent,
        group?.dataset.group,
      ]
      item.hidden =
        !!query && !content.some((part) => part?.toLowerCase().includes(query))
      if (item.hidden) continue
      matches++
      if (group) groups.add(group)
      if (!item.matches(":disabled, [aria-disabled=true]")) choices.push(item)
    }
    for (const group of list.querySelectorAll<HTMLElement>("[data-group]"))
      group.hidden = !groups.has(group)
    const empty = list.querySelector<HTMLElement>("[data-empty]")
    if (empty) empty.hidden = matches > 0
    if (!open()) {
      list.showPopover()
      field.setAttribute("aria-expanded", "true")
    }
    position()
    if (reset) list.scrollTop = 0
    highlight(
      !reset && active && choices.includes(active) ? active : choices[0]
    )
  }
  function option(event: Event) {
    const item = (event.target as Element).closest<HTMLElement>("[role=option]")
    return item && choices.includes(item) ? item : undefined
  }
  list.addEventListener(
    "pointermove",
    (e) => {
      const item = option(e)
      if (item && e.pointerType === "mouse" && item !== active) highlight(item)
    },
    { signal }
  )
  list.addEventListener("mousedown", (e) => e.preventDefault(), { signal })
  list.addEventListener(
    "click",
    (e) => {
      const item = option(e)
      if (!item || !open() || field.matches(":disabled")) return
      highlight(item)
      if (!multiple) close()
      choose(item, field)
    },
    { signal }
  )
  field.addEventListener(
    "click",
    () => {
      if (!open()) filter(multiple ? field.value : "")
    },
    { signal }
  )
  field.addEventListener("input", () => filter(field.value), { signal })
  field.addEventListener(
    "keydown",
    (e) => {
      if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === "Escape" && open()) {
        e.preventDefault()
        e.stopPropagation()
        close()
      } else if (e.key === "Tab") close()
      else if (e.key === "Enter" && open()) {
        e.preventDefault()
        if (active && list.contains(active)) active.click()
      } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault()
        const down = e.key === "ArrowDown"
        if (!open()) {
          filter("")
          if (!down) highlight(choices.at(-1))
        } else if (active) {
          const index = choices.indexOf(active) + (down ? 1 : -1)
          highlight(choices[(index + choices.length) % choices.length])
        }
      }
    },
    { signal }
  )
  function outside(e: Event) {
    if (open() && !root.contains(e.target as Node)) close()
  }
  document.addEventListener("pointerdown", outside, { capture: true, signal })
  document.addEventListener("focusin", outside, { signal })
  document.addEventListener("scroll", position, { capture: true, signal })
  window.addEventListener("resize", position, { signal })
  const resize = new ResizeObserver(position)
  resize.observe(root)
  const observer = new MutationObserver(() => {
    if (open()) filter(query, false)
  })
  observer.observe(list, {
    subtree: true,
    childList: true,
    characterData: true,
    attributeFilter: [
      "role",
      "aria-disabled",
      "disabled",
      "data-label",
      "data-value",
      "data-keywords",
      "data-group",
    ],
  })
  observer.observe(field, { attributeFilter: ["disabled"] })
  return {
    field,
    list,
    signal,
    open,
    close,
    filter,
    dispose() {
      close()
      resize.disconnect()
      observer.disconnect()
      controller.abort()
    },
  }
}
