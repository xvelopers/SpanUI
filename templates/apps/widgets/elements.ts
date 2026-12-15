import { createApp, watch, type App, type VNode } from "vue"
import { mountShell } from "./shell"
import "./layout.css"
import "@fontsource-variable/figtree"

export function register(views: Record<string, () => VNode>) {
  let nextId = 0
  class Widget extends HTMLElement {
    private app?: App
    static observedAttributes = ["name"]
    connectedCallback() {
      this.attributeChangedCallback()
    }
    attributeChangedCallback(
      _attr?: string,
      oldName?: string,
      newName?: string
    ) {
      if (newName !== undefined && newName === oldName) return
      if (!this.isConnected) return
      const name = this.getAttribute("name") ?? ""
      const view = Object.hasOwn(views, name) ? views[name] : null
      this.unmount()
      if (!view) return
      this.app = createApp({ render: view })
      this.app.config.idPrefix = "widget-" + nextId++
      this.app.mount(this)
    }
    disconnectedCallback() {
      this.unmount()
    }
    private unmount() {
      this.app?.unmount()
      this.app = undefined
    }
  }
  customElements.define("span-widget", Widget)
}

// The shell listens for changes to a small snapshot. Individual widgets
// keep their own local state, focus and scroll position across updates.
export function observe<T>(
  snapshot: () => T,
  start: (root: HTMLElement) => () => void
) {
  function connect(root: HTMLElement, update: (next: T) => void) {
    const stop = start(root)
    const dispose = mountShell(root)
    const unsubscribe = watch(snapshot, update, { immediate: true })
    return () => {
      unsubscribe()
      dispose()
      stop()
    }
  }
  return { snapshot, connect }
}
