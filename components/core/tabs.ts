export function setupTabs(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  const prefix = root.id || "tabs-" + Math.random().toString(36).slice(2)
  let serial = 0
  let focused: HTMLElement | null = null
  let selected: HTMLElement | undefined

  function owned(role: string) {
    return Array.from(
      root.querySelectorAll<HTMLElement>("[role=" + role + "]")
    ).filter((el) => el.closest(".ui-tabs") === root)
  }
  function enabled(tab: HTMLElement) {
    return !tab.matches(":disabled, [aria-disabled=true], [hidden]")
  }
  function refresh(preferred?: HTMLElement) {
    const tabs = owned("tab")
    const panels = owned("tabpanel")
    const available = tabs.filter(enabled)
    const previous = preferred ?? selected
    selected =
      previous && available.includes(previous)
        ? previous
        : (available.find(
            (tab) => tab.getAttribute("aria-selected") === "true"
          ) ?? available[0])

    tabs.forEach((tab, i) => {
      tab.id ||= prefix + "-tab-" + serial++
      tab.tabIndex = tab === selected ? 0 : -1
      tab.setAttribute("aria-selected", String(tab === selected))
      const panel = panels[i]
      if (!panel) {
        tab.removeAttribute("aria-controls")
        return
      }
      panel.id ||= prefix + "-panel-" + serial++
      tab.setAttribute("aria-controls", panel.id)
      panel.setAttribute("aria-labelledby", tab.id)
    })
    panels.forEach((panel, i) => {
      if (!tabs[i]) panel.removeAttribute("aria-labelledby")
      panel.hidden = !selected || tabs[i] !== selected
      panel.tabIndex = 0
    })
    // Only restore lost focus if it was in this tab list, never from another control.
    if (focused && !available.includes(focused)) {
      focused = null
      if (
        document.activeElement === document.body ||
        tabs.includes(document.activeElement as HTMLElement)
      )
        selected?.focus()
    }
  }

  function tabFor(event: Event) {
    const tab = (event.target as Element).closest<HTMLElement>("[role=tab]")
    return tab?.closest(".ui-tabs") === root ? tab : null
  }
  root.addEventListener(
    "focusin",
    (event) => {
      focused = tabFor(event)
    },
    { signal }
  )
  root.addEventListener(
    "focusout",
    (event) => {
      if (event.relatedTarget) {
        focused = null
        return
      }
      // Wait until the observer has handled removals and keyed moves.
      requestAnimationFrame(() => {
        if (document.activeElement !== focused) focused = null
      })
    },
    { signal }
  )
  root.addEventListener(
    "click",
    (event) => {
      const tab = tabFor(event)
      if (tab && enabled(tab)) refresh(tab)
    },
    { signal }
  )
  root.addEventListener(
    "keydown",
    (event) => {
      const tab = tabFor(event)
      if (!tab || !enabled(tab)) return
      const vertical =
        tab.closest("[role=tablist]")?.getAttribute("aria-orientation") ===
        "vertical"
      const tabs = owned("tab").filter(enabled)
      const index = tabs.indexOf(tab)
      const next =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? tabs.length - 1
            : event.key === (vertical ? "ArrowDown" : "ArrowRight")
              ? index + 1
              : event.key === (vertical ? "ArrowUp" : "ArrowLeft")
                ? index - 1
                : null
      if (next === null) return
      event.preventDefault()
      const target = tabs[(next + tabs.length) % tabs.length]
      refresh(target)
      target.focus()
    },
    { signal }
  )

  const observer = new MutationObserver((changes) => {
    const moved =
      focused &&
      changes.some((change) =>
        Array.from(change.removedNodes).some((node) => node.contains(focused))
      )
    if (
      changes.some(
        (change) =>
          change.attributeName !== "hidden" ||
          (change.target as Element).matches("[role=tab]")
      )
    )
      refresh()
    if (moved && focused && document.activeElement === document.body)
      focused.focus()
  })
  refresh()
  observer.observe(root, {
    subtree: true,
    childList: true,
    attributeFilter: ["role", "disabled", "aria-disabled", "hidden"],
  })
  return () => {
    observer.disconnect()
    controller.abort()
  }
}
