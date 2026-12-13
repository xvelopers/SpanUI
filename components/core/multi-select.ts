import { setupListbox } from "./listbox"

export function setupMultiSelect(
  root: HTMLDivElement,
  state: () => {
    values: string[]
    change: (values: string[]) => void
    sync: (values: string[]) => void
    reset: () => string[]
  }
) {
  const { field, list, open, close, signal, filter, dispose } = setupListbox(
    root,
    choose
  )
  const proxy = root.querySelector("select")!
  function write(values: string[], defaults = false) {
    const selected = new Set(values)
    for (const option of proxy.options) {
      if (defaults) option.defaultSelected = selected.has(option.value)
      option.selected = selected.has(option.value)
    }
    if (values.length && proxy.validity.valid)
      field.removeAttribute("aria-invalid")
  }
  function commit(values: string[]) {
    write(values)
    state().change(values)
    proxy.dispatchEvent(new Event("input", { bubbles: true }))
    field.focus({ preventScroll: true })
    field.value = ""
    // A controlled parent can decline the edit.
    queueMicrotask(() => {
      if (signal.aborted) return
      write(state().values)
      if (open()) filter("", false)
    })
  }
  function choose(item: HTMLElement) {
    const value = item.dataset.value!
    const { values } = state()
    commit(
      values.includes(value)
        ? values.filter((v) => v !== value)
        : [...values, value]
    )
  }
  root.addEventListener(
    "click",
    (e) => {
      const target = e.target as Element
      if (
        target === field ||
        list.contains(target) ||
        field.matches(":disabled")
      )
        return
      const button = target.closest("button")
      if (button) {
        const value = button.dataset.remove
        commit(
          value === undefined ? [] : state().values.filter((v) => v !== value)
        )
        return
      }
      field.focus()
      if (open()) close()
      else filter("")
    },
    { signal }
  )
  field.addEventListener(
    "keydown",
    (e) => {
      if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === "Backspace" && !field.value && state().values.length) {
        e.preventDefault()
        commit(state().values.slice(0, -1))
      }
    },
    { signal }
  )
  const observer = new MutationObserver(() => {
    if (state().values.length && proxy.validity.valid)
      field.removeAttribute("aria-invalid")
  })
  observer.observe(list, { subtree: true, attributeFilter: ["aria-selected"] })
  // The items array is the authoritative set of available choices. Search
  // only hides rows, so filtering never removes a selection.
  const options = new MutationObserver(() => {
    const current = state()
    const available = new Set(
      Array.from(proxy.options, (option) => option.value)
    )
    const kept = current.values.filter((value) => available.has(value))
    if (kept.length === current.values.length) return
    write(kept)
    current.change(kept)
    proxy.dispatchEvent(new Event("input", { bubbles: true }))
  })
  options.observe(proxy, {
    childList: true,
    subtree: true,
    attributeFilter: ["value"],
  })
  function sync() {
    const values = Array.from(proxy.selectedOptions, (option) => option.value)
    // The browser restores defaultSelected after reset listeners finish.
    // Preserve the form engine's values through that native reset.
    write(values, true)
    state().sync(values)
  }
  proxy.addEventListener("pureui-sync", sync, { signal })
  // Vue can attach the parent form before running the child's mounted hook.
  if (proxy.name && proxy.form?.hasAttribute("data-pureui-form")) sync()
  proxy.addEventListener(
    "invalid",
    (e) => {
      e.preventDefault()
      field.setAttribute("aria-invalid", "true")
      field.focus()
    },
    { signal }
  )
  proxy.form?.addEventListener(
    "reset",
    (e) => {
      queueMicrotask(() => {
        if (signal.aborted || e.defaultPrevented) return
        close()
        field.removeAttribute("aria-invalid")
        if (!proxy.name || !proxy.form?.hasAttribute("data-pureui-form"))
          write(state().reset(), true)
      })
    },
    { signal }
  )
  return () => {
    observer.disconnect()
    options.disconnect()
    dispose()
  }
}
