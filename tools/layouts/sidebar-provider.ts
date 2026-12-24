// The provider owns one primary sidebar. Fixed secondary panels and nested
// providers keep their own controls.
function mountSidebar(root: HTMLElement, storageKey?: string) {
  const shell = root.matches(".pl-shell")
    ? root
    : root.querySelector<HTMLElement>(":scope > .pl-shell")
  const inset = !!shell?.querySelector(":scope > [data-shell-inset]")
  const primary = (shell ?? root).querySelector<HTMLElement>(
    ":scope > .ui-sidebar, :scope > .content-row > .ui-sidebar"
  )
  if (!primary) return () => {}
  const panel = primary
  const controller = new AbortController()
  const { signal } = controller
  const compact = matchMedia("(max-width: 850px)")
  const key = storageKey && storageKey + ".sidebar"
  const owned = (node: Element) => node.closest(".pl-sidebar-provider") === root
  const triggers = Array.from(
    root.querySelectorAll<HTMLButtonElement>(
      ".pl-sidebar-trigger, .pl-sidebar-rail"
    )
  ).filter(owned)
  const trigger = triggers.find((button) => !panel.contains(button))
  let chosen = false
  let mobile = false
  let collapsed = panel.dataset.collapsed === "true"
  try {
    const saved = key && localStorage.getItem(key)
    if (saved) {
      chosen = true
      collapsed = saved === "collapsed"
    }
  } catch {}
  let mobileOpen = false
  let opener = trigger
  function sync() {
    if (shell) mobileOpen = panel.matches(":popover-open")
    const fixed = panel.dataset.collapsible === "none"
    const closed = !mobile && !fixed && collapsed
    shell?.toggleAttribute("data-compact", mobile)
    shell?.toggleAttribute(
      "data-icons",
      closed && panel.dataset.collapsible !== "offcanvas"
    )
    shell?.toggleAttribute(
      "data-offcanvas",
      closed && panel.dataset.collapsible === "offcanvas"
    )
    panel.dataset.collapsed = String(closed)
    panel.dataset.mobile = String(mobile && mobileOpen)
    for (const button of triggers) {
      button.hidden = !mobile && fixed
      button.setAttribute(
        "aria-expanded",
        String(mobile ? mobileOpen : !closed)
      )
      if (panel.id) button.setAttribute("aria-controls", panel.id)
      else button.removeAttribute("aria-controls")
    }
    if (
      closed &&
      panel.dataset.collapsible === "offcanvas" &&
      panel.contains(document.activeElement)
    )
      trigger?.focus()
  }
  function close() {
    if (!mobileOpen) return
    if (shell && panel.matches(":popover-open")) panel.hidePopover()
    mobileOpen = false
    sync()
    opener?.focus()
  }
  function toggle(button = trigger) {
    if (mobile) {
      if (mobileOpen) return close()
      opener = button
      if (shell) panel.showPopover()
      mobileOpen = true
      sync()
      const first =
        panel.querySelector<HTMLElement>(".pl-sidebar-close") ??
        panel.querySelector<HTMLElement>(
          "button:not([disabled]),a[href],summary"
        )
      first?.focus()
    } else if (panel.dataset.collapsible !== "none") {
      chosen = true
      collapsed = !collapsed
      if (key)
        try {
          localStorage.setItem(key, collapsed ? "collapsed" : "expanded")
        } catch {}
      sync()
    }
  }
  function size() {
    if (shell) {
      const width = shell.clientWidth
      if (!chosen) collapsed = !inset && width < 1080
      mobile = inset ? width <= 850 : width < 760
      if (mobile) panel.popover = "auto"
      else panel.removeAttribute("popover")
    } else {
      mobile = compact.matches
      mobileOpen = false
    }
    sync()
  }
  const resize = shell ? new ResizeObserver(size) : null
  if (shell) {
    resize?.observe(shell)
    panel.addEventListener("toggle", sync, { signal })
  } else compact.addEventListener("change", size, { signal })
  const observer = new MutationObserver(sync)
  observer.observe(panel, {
    attributes: true,
    attributeFilter: ["data-collapsible", "id"],
  })
  root.addEventListener(
    "keydown",
    (event) => {
      if (event.defaultPrevented || !owned(event.target as Element)) return
      // Let a nested menu consume Escape before closing the drawer.
      if (event.key === "Escape" && !panel.querySelector(":popover-open"))
        close()
      if (
        trigger &&
        !trigger.hidden &&
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "b"
      ) {
        event.preventDefault()
        toggle()
      }
    },
    { signal }
  )
  // Dismiss before an action opens a dialog so focus returns to its trigger.
  panel.addEventListener(
    "click",
    (event) => {
      const target = event.target as Element
      if (owned(target) && target.closest("[data-close-nav]")) close()
    },
    { signal, capture: true }
  )
  root.addEventListener(
    "click",
    (event) => {
      const target = event.target as Element
      if (!owned(target)) return
      const control = target.closest<HTMLButtonElement>(
        ".pl-sidebar-trigger,.pl-sidebar-rail"
      )
      if (control) toggle(control)
      else if (
        !panel.contains(target) ||
        target.closest(".pl-sidebar-close,[data-nav],a[href]")
      )
        close()
    },
    { signal }
  )
  size()
  return () => {
    resize?.disconnect()
    if (shell) panel.removeAttribute("popover")
    controller.abort()
    observer.disconnect()
  }
}
