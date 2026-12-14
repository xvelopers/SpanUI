function mountBlocks(root: HTMLElement, storageKey?: string) {
  type Place = "main" | "side" | "links"
  type Row = {
    id: string
    entry: HTMLElement
    unit: HTMLElement
    place: Place
    rank: number
    locked: boolean
  }
  const find = (s: string) => root.querySelector<HTMLElement>(s)!
  const registry = find("[data-registry]"),
    rail = find("[data-rail]"),
    links = find("[data-link-list]"),
    detail = find("[data-link-detail]"),
    live = find("[data-announce]")
  const places: Place[] = ["main", "side", "links"]
  const zones = {
    main: find("[data-zone=main]"),
    side: find("[data-zone=side]"),
    links,
  }
  const key = storageKey && storageKey + ".blocks"
  const controller = new AbortController(),
    { signal } = controller
  function defaults() {
    return {
      main: [] as string[],
      side: [] as string[],
      links: [] as string[],
      collapsed: Array.from(
        registry.querySelectorAll<HTMLElement>(
          ":scope > [data-default-collapsed]"
        ),
        (entry) => entry.dataset.section!
      ),
      pinned: [] as string[],
      expanded: false,
    }
  }
  let state = defaults()
  try {
    const saved = key && JSON.parse(localStorage.getItem(key) ?? "null")
    if (saved) {
      for (const k of [...places, "pinned", "collapsed"] as const)
        if (Array.isArray(saved[k]))
          state[k] = [
            ...new Set<string>(
              saved[k].filter((x: unknown) => typeof x === "string")
            ),
          ]
      state.expanded = saved.expanded === true
    }
  } catch {}
  const rows = new Map<string, Row>()
  let active = "",
    dragged = ""
  const title = (row: Row) => row.entry.dataset.label || row.id
  const placeOf = (row: Row) =>
    row.locked
      ? row.place
      : (places.find((p) => state[p].includes(row.id)) ?? row.place)
  function ordered(place: Place) {
    const ranked = Array.from(rows.values()).sort((a, b) => a.rank - b.rank)
    const list = state[place]
      .map((id) => rows.get(id))
      .filter((r): r is Row => !!r && !r.locked && placeOf(r) === place)
    for (const row of ranked.filter(
      (r) => !r.locked && placeOf(r) === place && !list.includes(r)
    )) {
      const i = list.findIndex((other) => other.rank > row.rank)
      list.splice(i < 0 ? list.length : i, 0, row)
    }
    ranked
      .filter((r) => r.place === place)
      .forEach((row, i) => {
        if (row.locked) list.splice(i, 0, row)
      })
    return list
  }
  function persist() {
    if (key)
      try {
        localStorage.setItem(key, JSON.stringify(state))
      } catch {}
    root.dispatchEvent(
      new CustomEvent("layout-change", {
        bubbles: true,
        detail: structuredClone(state),
      })
    )
  }
  function toggle(group: "pinned" | "collapsed", id: string, on: boolean) {
    state[group] = state[group].filter((k) => k !== id)
    if (on) state[group].push(id)
  }
  function update(row: Row) {
    const { unit, entry, id } = row,
      place = placeOf(row)
    const pin = state.pinned.includes(id),
      canCollapse = entry.dataset.collapsible !== "false" && place !== "links"
    const collapsed =
      canCollapse &&
      !pin &&
      state.collapsed.includes(id) &&
      !unit.matches(":popover-open")
    unit.dataset.placement = place
    unit.toggleAttribute("data-pinned", pin)
    unit.toggleAttribute("data-collapsed", collapsed)
    unit.querySelector<HTMLElement>("[data-body]")!.hidden = collapsed
    const head = unit.querySelector<HTMLButtonElement>("[data-act=collapse]")!
    head.disabled = !canCollapse || pin || unit.matches(":popover-open")
    head.setAttribute("aria-expanded", String(!collapsed))
    for (const button of unit.querySelectorAll<HTMLButtonElement>(
      ":scope > header [data-act]"
    )) {
      const a = button.dataset.act!
      if (a === "pin") {
        button.hidden = !canCollapse
        button.querySelector("span")!.textContent = pin
          ? "Allow collapsing"
          : "Keep open"
      }
      if (
        a === "handle" ||
        a === "up" ||
        a === "down" ||
        places.includes(a as Place)
      )
        button.hidden =
          row.locked || a === place || (a === "handle" && place === "links")
      if (a === "up" || a === "down") {
        const list = ordered(place).filter((r) => !r.locked)
        button.disabled =
          list.indexOf(row) === (a === "up" ? 0 : list.length - 1)
      }
      if (a === "full") {
        button.hidden = place !== "side"
        button.setAttribute(
          "aria-pressed",
          String(unit.matches(":popover-open"))
        )
        button.setAttribute(
          "aria-label",
          (unit.matches(":popover-open") ? "Exit fullscreen " : "Fullscreen ") +
            title(row)
        )
      }
    }
    if (!collapsed && (place !== "links" || active === id))
      entry.dispatchEvent(new Event("show-block"))
  }
  function item(row: Row, nav: boolean) {
    const b = document.createElement("button")
    b.type = "button"
    b.dataset.reveal = row.id
    b.setAttribute("aria-label", title(row))
    b.title = title(row)
    const icon = document.createElement("span")
    const glyph = row.unit.querySelector("[data-act=collapse] svg")
    if (row.entry.dataset.icon && glyph) icon.append(glyph.cloneNode(true))
    else if (nav) icon.textContent = title(row).charAt(0).toUpperCase()
    const label = document.createElement("span")
    label.textContent = title(row)
    b.append(icon, label)
    if (!nav) {
      const count = row.unit.querySelector("[data-block-count]")!
      if (Number(row.entry.dataset.count)) b.append(count.cloneNode(true))
      for (const svg of find("[data-link-icons]").children)
        b.append(svg.cloneNode(true))
      const link = document.createElement("div")
      link.dataset.linkRow = row.id
      if (!row.locked) {
        const grip = row.unit
          .querySelector<HTMLElement>(":scope > header [data-act=handle]")!
          .cloneNode(true) as HTMLElement
        grip.hidden = false
        link.append(grip)
      }
      link.append(b)
      return link
    }
    return b
  }
  function errors() {
    for (const row of rows.values()) {
      const bad = !!row.unit.querySelector('[aria-invalid="true"]')
      row.unit.toggleAttribute("data-invalid", bad)
    }
    for (const btn of root.querySelectorAll<HTMLElement>("[data-reveal]")) {
      const row = rows.get(btn.dataset.reveal!)
      if (!row) continue
      const bad = row.unit.hasAttribute("data-invalid")
      btn.toggleAttribute("data-invalid", bad)
      btn.setAttribute(
        "aria-label",
        title(row) + (bad ? ", contains errors" : "")
      )
    }
  }
  function placeNode(parent: HTMLElement, node: HTMLElement, i: number) {
    const before = parent.children.item(i)
    if (node === before) return
    if (parent.isConnected && node.isConnected && "moveBefore" in parent)
      (
        parent as HTMLElement & {
          moveBefore: (a: Node, b: Node | null) => void
        }
      ).moveBefore(node, before)
    else parent.insertBefore(node, before)
  }
  function render() {
    const center = ordered("main"),
      side = ordered("side"),
      linked = ordered("links")
    if (!linked.some((row) => row.id === active)) active = ""
    const nav = find("[data-section-nav]")
    nav.hidden = center.length < 2 || root.dataset.nav === "false"
    nav.toggleAttribute("data-expanded", state.expanded)
    nav
      .querySelector("button")
      ?.setAttribute("aria-expanded", String(state.expanded))
    rail.replaceChildren(...center.map((r) => item(r, true)))
    links.replaceChildren(...linked.map((r) => item(r, false)))
    find("[data-links-card]").hidden = !linked.length
    find("[data-panel]").toggleAttribute(
      "data-empty",
      !linked.length && !side.length
    )
    find("[data-panel-list]").hidden = !!active
    detail.hidden = !active
    center.forEach((r, i) => placeNode(zones.main, r.unit, i))
    side.forEach((r, i) => placeNode(zones.side, r.unit, i))
    for (const r of linked) {
      if (r.id === active) placeNode(find("[data-link-body]"), r.unit, 0)
      else if (r.unit.parentElement !== r.entry) r.entry.append(r.unit)
    }
    for (const r of rows.values()) update(r)
    errors()
    highlight()
  }
  function sync() {
    for (const [id, r] of rows) {
      if (!registry.contains(r.entry) || r.entry.dataset.section !== id) {
        if (r.unit.hasAttribute("popover")) unlock()
        r.entry.append(r.unit)
        rows.delete(id)
      }
    }
    const seen = new Set<string>()
    for (const entry of registry.querySelectorAll<HTMLElement>(
      ":scope > [data-section]"
    )) {
      const id = entry.dataset.section!
      if (!id || seen.has(id)) throw Error("Block requires a unique id")
      seen.add(id)
      const unit =
        rows.get(id)?.unit ??
        entry.querySelector<HTMLElement>(":scope > [data-unit]")!
      const place = entry.dataset.placement as Place
      rows.set(id, {
        id,
        entry,
        unit,
        place: places.includes(place) ? place : "main",
        rank: Number(entry.dataset.rank) || 0,
        locked: entry.dataset.movable === "false",
      })
      unit.dataset.blockId = id

      const menu = unit.querySelector<HTMLElement>("[data-section-menu]")!
      unit.querySelector<HTMLButtonElement>(
        "[data-act=options]"
      )!.popoverTargetElement = menu
    }
    render()
  }
  function move(row: Row, place: Place, at?: number) {
    if (row.locked) return
    for (const p of places) {
      const visible = ordered(p)
        .filter((r) => !r.locked && r !== row)
        .map((r) => r.id)
      if (p === place) visible.splice(at ?? visible.length, 0, row.id)
      const old = state[p]
      old.forEach((id, index) => {
        if (!rows.has(id)) visible.splice(index, 0, id)
      })
      state[p] = visible
    }
    active = ""
    render()
    persist()
    live.textContent =
      title(row) +
      " moved to " +
      place +
      ", position " +
      (ordered(place).indexOf(row) + 1)
    if (place === "links")
      linkFor(row.id)
        ?.parentElement?.querySelector<HTMLElement>("[data-act=handle]")
        ?.focus()
    else row.unit.querySelector<HTMLElement>("[data-act=handle]")?.focus()
  }
  function linkFor(id: string) {
    return Array.from(links.querySelectorAll("button")).find(
      (b) => b.dataset.reveal === id
    )
  }
  function reveal(id: string, focus = true) {
    const r = rows.get(id)
    if (!r) return
    active = placeOf(r) === "links" ? id : ""
    toggle("collapsed", id, false)
    render()
    persist()
    r.unit.tabIndex = -1
    if (focus) r.unit.focus({ preventScroll: true })
    r.unit.scrollIntoView({ block: "nearest" })
    if (placeOf(r) === "main") highlight(id)
  }
  function step(r: Row, offset: number) {
    const p = placeOf(r),
      list = ordered(p).filter((x) => !x.locked)
    const next = list.indexOf(r) + offset
    if (next >= 0 && next < list.length) move(r, p, next)
  }
  function rowFor(el: Element) {
    const target = el.closest<HTMLElement>(
      "[data-block-id],[data-reveal],[data-link-row]"
    )
    return rows.get(
      target?.dataset.blockId ??
        target?.dataset.reveal ??
        target?.dataset.linkRow ??
        ""
    )
  }
  const disabled: HTMLElement[] = []
  function unlock() {
    for (const el of disabled.splice(0)) el.inert = false
    root.removeAttribute("data-full")
  }
  function full(r: Row) {
    const el = r.unit
    if (el.matches(":popover-open")) {
      el.hidePopover()
      el.removeAttribute("popover")
      unlock()
      el.querySelector<HTMLButtonElement>("[data-act=full]")?.focus()
    } else {
      el.popover = "manual"
      el.showPopover()
      root.setAttribute("data-full", "")
      for (
        let node: HTMLElement | null = el;
        node?.parentElement;
        node = node.parentElement
      ) {
        for (const child of node.parentElement.children) {
          if (
            child !== node &&
            child instanceof HTMLElement &&
            !child.inert &&
            !child.matches("style,script")
          ) {
            child.inert = true
            disabled.push(child)
          }
        }
        if (node.parentElement === document.body) break
      }
      el.querySelector<HTMLButtonElement>("[data-act=full]")?.focus()
    }
    update(r)
  }
  function reset() {
    for (const row of rows.values())
      if (row.unit.matches(":popover-open")) full(row)
    state = defaults()
    active = ""
    find(".pl-panels").dispatchEvent(new Event("reset-panels"))
    render()
    persist()
    live.textContent = "Layout reset"
  }
  root.addEventListener(
    "click",
    (event) => {
      const el = event.target as Element
      const menu = el.closest<HTMLElement>("[data-section-menu]:popover-open")
      if (menu && el.closest("button")) menu.hidePopover()
      const target = el.closest<HTMLElement>("[data-act],[data-reveal]")
      if (
        !target &&
        el.closest(".pl-page") === root &&
        el.matches("[data-unit][data-collapsed], [data-unit] > header")
      ) {
        el.closest("[data-unit]")
          ?.querySelector<HTMLButtonElement>("[data-act=collapse]")
          ?.click()
        return
      }
      if (!target || target.closest(".pl-page") !== root) return
      if (target.dataset.reveal) {
        reveal(target.dataset.reveal)
        return
      }
      const action = target.dataset.act!
      if (action === "reset") {
        reset()
        return
      }
      if (action === "back") {
        const id = active
        active = ""
        render()
        linkFor(id)?.focus()
        return
      }
      if (action === "rail") {
        state.expanded = !state.expanded
        render()
        persist()
        return
      }
      const row = rowFor(target)
      if (!row) return
      const { id, unit } = row
      if (action === "options") {
        const menu = unit.querySelector<HTMLElement>("[data-section-menu]")!
        const rect = target.getBoundingClientRect()
        menu.style.left =
          Math.max(6, Math.min(innerWidth - 214, rect.right - 208)) + "px"
        menu.style.top =
          Math.max(6, Math.min(innerHeight - 284, rect.bottom + 4)) + "px"
        return
      }
      if (action === "full") {
        full(row)
        return
      }
      if (action === "collapse" || action === "pin") {
        const group = action === "pin" ? "pinned" : "collapsed"
        toggle(group, id, !state[group].includes(id))
        if (group === "pinned") toggle("collapsed", id, false)
        update(row)
        persist()
        return
      }
      if (unit.matches(":popover-open")) full(row)
      if (action === "up" || action === "down")
        step(row, action === "up" ? -1 : 1)
      if (places.includes(action as Place)) move(row, action as Place)
    },
    { signal }
  )
  root.addEventListener(
    "keydown",
    (event) => {
      if (event.defaultPrevented) return
      if (
        event.key === "Escape" &&
        !root.querySelector("dialog[open],:popover-open:not([data-unit])")
      ) {
        const open = Array.from(rows.values()).find((r) =>
          r.unit.matches(":popover-open")
        )
        if (open) {
          event.preventDefault()
          full(open)
        } else if (active) {
          event.preventDefault()
          find("[data-act=back]").click()
        }
        return
      }
      const el = event.target as HTMLElement,
        r = rowFor(el)
      if (
        !r ||
        r.locked ||
        !el.matches("[data-act=handle],[data-link-list] [data-reveal]")
      )
        return
      const k = event.key
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(k))
        return
      event.preventDefault()
      if (k === "ArrowUp" || k === "ArrowDown")
        step(r, k === "ArrowUp" ? -1 : 1)
      else {
        const next =
          places[
            places.indexOf(placeOf(r)) +
              ((k === "ArrowRight") !==
              (getComputedStyle(root).direction === "rtl")
                ? 1
                : -1)
          ]
        if (next) move(r, next)
      }
    },
    { signal }
  )
  type Destination = {
    place: Place
    index: number
    marker: HTMLElement
    edge: "before" | "after" | "empty"
  }
  let source: HTMLElement | null = null
  let indicator: HTMLElement | null = null
  function indicate(next?: Destination) {
    if (indicator && indicator !== next?.marker)
      indicator.removeAttribute("data-insert")
    indicator = next?.marker ?? null
    if (indicator && next && indicator.dataset.insert !== next.edge)
      indicator.dataset.insert = next.edge
  }
  function end() {
    indicate()
    source?.removeAttribute("data-dragging")
    source = null
    root.removeAttribute("data-moving")
    dragged = ""
    if (!active) find("[data-links-card]").hidden = !ordered("links").length
    find("[data-panel]").toggleAttribute(
      "data-empty",
      !ordered("links").length && !ordered("side").length
    )
  }
  // Use one calculation for the preview and the drop, including gaps between cards.
  function destination(
    row: Row,
    el: Element,
    y: number
  ): Destination | undefined {
    if (el.closest(".pl-page") !== root) return
    const zone =
      el.closest<HTMLElement>("[data-zone]") ??
      (el.closest("[data-links-card]")
        ? links
        : !active && el.closest("[data-panel]")
          ? zones.side
          : el.closest("[data-main]")
            ? zones.main
            : null)
    if (!zone) return
    const place = zone.dataset.zone as Place
    const candidates = Array.from(zone.children).filter(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && node !== source && !rowFor(node)?.locked
    )
    const before = candidates.findIndex((node) => {
      const rect = node.getBoundingClientRect()
      return y < rect.top + rect.height / 2
    })
    const index = before === -1 ? candidates.length : before
    if (
      placeOf(row) === place &&
      ordered(place)
        .filter((r) => !r.locked)
        .indexOf(row) === index
    )
      return
    const marker = candidates[index] ?? candidates.at(-1)
    if (!marker && zone.firstElementChild instanceof HTMLElement)
      return {
        place,
        index,
        marker: zone.lastElementChild as HTMLElement,
        edge: "after",
      }
    return {
      place,
      index,
      marker: marker ?? zone,
      edge: !marker ? "empty" : before === -1 ? "after" : "before",
    }
  }
  root.addEventListener(
    "dragstart",
    (e) => {
      const handle = (e.target as Element).closest<HTMLElement>(
        "[data-act=handle]"
      )
      if (!handle || handle.closest(".pl-page") !== root || !e.dataTransfer)
        return
      const row = rowFor(handle)
      const item = handle.closest<HTMLElement>(
        "[data-block-id],[data-link-row]"
      )
      if (!row || row.locked || !item || item.matches(":popover-open")) {
        e.preventDefault()
        return
      }
      source = item
      dragged = row.id
      const rect = item.getBoundingClientRect()
      e.dataTransfer.effectAllowed = "move"
      e.dataTransfer.setData("application/x-spanui-block", row.id)
      e.dataTransfer.setDragImage(
        item,
        e.clientX - rect.left,
        e.clientY - rect.top
      )
      root.setAttribute("data-moving", "")
      find("[data-panel]").removeAttribute("data-empty")
      find("[data-links-card]").hidden = false
      requestAnimationFrame(() => {
        if (source === item) item.setAttribute("data-dragging", "")
      })
    },
    { signal }
  )
  for (const event of ["dragover", "drop"] as const) {
    root.addEventListener(
      event,
      (e) => {
        const row = rows.get(dragged)
        if (!row) return
        const next = destination(row, e.target as Element, e.clientY)
        e.preventDefault()
        if (event === "dragover") {
          if (e.dataTransfer) e.dataTransfer.dropEffect = next ? "move" : "none"
          indicate(next)
        } else {
          end()
          if (next) move(row, next.place, next.index)
        }
      },
      { signal }
    )
  }
  root.addEventListener(
    "dragleave",
    (e) => {
      if (!(e.relatedTarget instanceof Node && root.contains(e.relatedTarget)))
        indicate()
    },
    { signal }
  )
  root.addEventListener("dragend", end, { signal })
  function highlight(selected?: string) {
    const list = ordered("main")
    const atBottom =
      innerHeight + scrollY >= document.documentElement.scrollHeight - 4
    const activeRow = atBottom
      ? list.at(-1)
      : list.filter((r) => r.unit.getBoundingClientRect().top <= 80).at(-1)
    const current = selected ?? activeRow?.id ?? list[0]?.id ?? ""
    const navVisible = !!find("[data-section-nav]").offsetWidth
    for (const r of list)
      r.unit.toggleAttribute("data-current", navVisible && r.id === current)
    for (const b of rail.querySelectorAll("button"))
      b.setAttribute("aria-current", String(b.dataset.reveal === current))
  }
  window.addEventListener("resize", () => highlight(), { signal })
  window.addEventListener("scroll", () => highlight(), {
    signal,
    passive: true,
  })
  root.addEventListener(
    "reveal-block",
    (e) => reveal((e as CustomEvent<string>).detail),
    { signal }
  )
  root.addEventListener("reset-layout", reset, { signal })
  const registration = new MutationObserver(sync)
  registration.observe(registry, { childList: true })
  const props = new MutationObserver(sync)
  props.observe(registry, {
    subtree: true,
    attributes: true,
    attributeFilter: [
      "data-section",
      "data-icon",
      "data-rank",
      "data-label",
      "data-count",
      "data-movable",
      "data-collapsible",
    ],
  })
  const validation = new MutationObserver(() => {
    errors()
    const first = root.querySelector<HTMLElement>("[aria-invalid=true]")
    if (first && !first.getClientRects().length) {
      const row = rowFor(first)
      if (row) {
        reveal(row.id, false)
        first.focus()
      }
    }
  })
  validation.observe(root, {
    attributes: true,
    subtree: true,
    attributeFilter: ["aria-invalid"],
  })
  const form = root.closest("form")
  form?.addEventListener(
    "submit",
    () => {
      const first = root.querySelector<HTMLElement>("[aria-invalid=true]")
      const row = first && rowFor(first)
      if (row && first && !first.getClientRects().length) {
        reveal(row.id, false)
        first.focus()
      }
    },
    { signal }
  )
  sync()
  return () => {
    end()
    unlock()
    props.disconnect()
    registration.disconnect()
    validation.disconnect()
    controller.abort()
    for (const r of rows.values()) {
      r.unit.removeAttribute("popover")
      if (r.unit.parentElement !== r.entry) r.entry.append(r.unit)
    }
  }
}
