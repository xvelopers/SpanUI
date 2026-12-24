function mountShell(root: HTMLElement, storageKey?: string) {
  // A surrounding SidebarProvider owns the controls and persistence.
  if (root.parentElement?.classList.contains("pl-sidebar-provider"))
    return () => {}
  const nav = root.querySelector<HTMLElement>(":scope > [data-shell-nav]")
  if (!nav) return () => {}
  const controller = new AbortController(),
    { signal } = controller
  const trigger = root.querySelector<HTMLButtonElement>("[data-shell-toggle]")
  const key = storageKey && storageKey + ".sidebar"
  let closed = false,
    chosen = false
  try {
    const saved = key && localStorage.getItem(key)
    if (saved) {
      chosen = true
      closed = saved === "collapsed"
    }
  } catch {}
  const inset = !!root.querySelector(":scope > [data-shell-inset]")
  let mobile = false
  const mode = () => nav!.dataset.collapsible ?? "icon"
  function sync() {
    const fixed = mode() === "none"
    const collapsed = !mobile && !fixed && closed
    root.toggleAttribute("data-compact", mobile)
    nav!.dataset.collapsed = String(collapsed)
    root.toggleAttribute("data-icons", collapsed && mode() === "icon")
    root.toggleAttribute("data-offcanvas", collapsed && mode() === "offcanvas")
    if (trigger) trigger.hidden = !mobile && fixed
    if (
      collapsed &&
      mode() === "offcanvas" &&
      nav!.contains(document.activeElement)
    )
      trigger?.focus()
    trigger?.setAttribute(
      "aria-expanded",
      String(mobile ? nav!.matches(":popover-open") : !collapsed)
    )
  }
  function size() {
    const small = inset ? root.clientWidth <= 850 : root.clientWidth < 760
    if (!chosen) closed = !inset && root.clientWidth < 1080
    if (small !== mobile) {
      mobile = small
      if (small) {
        nav!.popover = "auto"
        if (trigger) trigger.popoverTargetElement = nav
      } else {
        nav!.removeAttribute("popover")
        if (trigger) trigger.popoverTargetElement = null
      }
    }
    sync()
  }
  const observer = new ResizeObserver(size)
  observer.observe(root)
  const modes = new MutationObserver(sync)
  modes.observe(nav, {
    attributes: true,
    attributeFilter: ["data-collapsible"],
  })
  size()
  nav.addEventListener("toggle", sync, { signal })
  nav.addEventListener(
    "click",
    (event) => {
      if (mobile && (event.target as Element).closest("a,[data-close-nav]"))
        nav.hidePopover()
    },
    { signal }
  )
  trigger?.addEventListener(
    "click",
    () => {
      if (mobile || mode() === "none") return
      chosen = true
      closed = !closed
      if (key)
        try {
          localStorage.setItem(key, closed ? "collapsed" : "expanded")
        } catch {}
      sync()
    },
    { signal }
  )
  root.addEventListener(
    "keydown",
    (event) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "b" &&
        !event.defaultPrevented &&
        trigger &&
        !trigger.hidden
      ) {
        event.preventDefault()
        trigger.click()
      }
    },
    { signal }
  )
  return () => {
    observer.disconnect()
    modes.disconnect()
    if (trigger) trigger.hidden = false
    controller.abort()
    nav.removeAttribute("popover")
    if (trigger) trigger.popoverTargetElement = null
  }
}
