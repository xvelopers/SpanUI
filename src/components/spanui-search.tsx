import {
  frameworks,
  frameworkIds,
  type Framework,
  isAdapter,
} from "@spanui/frameworks"
import * as React from "react"
import Link from "@/components/site-link"
import { standaloneDescriptions } from "@spanui/catalog"
import {
  apiLinks,
  formLinks,
  frameworkPath,
  layoutLinks,
} from "@spanui/navigation"
import { posts } from "@/lib/blog"
import { Command } from "@spanui/react/command"
import { IconArrowBack, IconArrowRight, IconSearch } from "@tabler/icons-react"

import { copyToClipboard } from "./copy-button"
import styles from "./spanui-search.module.css"

type Page = { title: string; href: string }

export function DocsSearch({
  path,
  framework,
  pages,
  items,
}: {
  path: string
  framework: Framework
  pages: Page[]
  items: (Page & { name: string })[]
}) {
  const dialog = React.useRef<HTMLDialogElement>(null)
  const field = React.useRef<HTMLInputElement>(null)
  const resultsId = React.useId()
  const [component, setComponent] = React.useState<string | null>(null)
  const [feedback, setFeedback] = React.useState("")
  const [mac, setMac] = React.useState(false)
  const api = apiLinks(framework)
  const layoutPages = layoutLinks(framework).map(({ title, href }) => ({
    title: "Layouts · " + title,
    href,
  }))
  const links = [
    { title: "Home", href: "/" },
    ...pages,
    ...(!isAdapter(framework)
      ? [
          { title: "React forms", href: "/docs/forms/react" },
          { title: "Vue forms", href: "/docs/forms/vue" },
        ]
      : []),
    ...formLinks(framework).map(({ title, href }) => ({
      title: "Forms · " + title,
      href,
    })),
    ...api.map(({ title, section, href }) => ({
      title: section + " · " + title,
      href,
    })),
    { title: "Installation", href: "/docs/installation" },
    { title: "CSS only", href: "/docs/css" },
    { title: "CLI commands", href: "/docs/installation#cli" },
  ]
  for (const alternate of frameworkIds) {
    if (alternate === framework) continue
    const href = frameworkPath(path, alternate)
    if (!links.some((item) => item.href === href)) {
      links.push({ title: frameworks[alternate].label + " docs", href })
    }
  }

  function pageGroup(label: string, entries: Page[]) {
    if (!entries.length) return null
    return (
      <div role="group" aria-label={label}>
        {entries.map(({ title, href }) => (
          <Link
            key={href}
            href={href}
            tabIndex={-1}
            role="option"
            data-value=""
            onClick={() => dialog.current?.close()}
          >
            <IconArrowRight size={16} aria-hidden="true" />
            {title}
          </Link>
        ))}
      </div>
    )
  }

  const open = React.useCallback(() => {
    const input = field.current
    if (!input || !dialog.current) return
    setFeedback("")
    dialog.current.showModal()
    input.value = ""
    input.dispatchEvent(new Event("input", { bubbles: true }))
    input.focus({ preventScroll: true })
  }, [])

  React.useEffect(() => {
    const modal = dialog.current!
    setMac(/Mac|iPhone|iPad/.test(navigator.platform))
    function highlight(event: Event) {
      setComponent((event as CustomEvent<string | null>).detail || null)
      setFeedback("")
    }
    function key(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.repeat ||
        event.altKey
      )
        return
      const shortcut =
        (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k"
      if (!shortcut && event.key !== "/") return
      if (
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          event.target.matches("input,textarea,select"))
      )
        return
      event.preventDefault()
      open()
    }
    modal.addEventListener("item-highlight", highlight)
    document.addEventListener("keydown", key)
    return () => {
      modal.removeEventListener("item-highlight", highlight)
      document.removeEventListener("keydown", key)
    }
  }, [open])

  async function copyComponent() {
    // Arrow keys update the command's active option before React paints the footer.
    const active = dialog.current?.querySelector<HTMLElement>(
      '[role="option"][data-active="true"]'
    )?.dataset.value
    if (!active) return
    try {
      const response = await fetch(
        "/standalone/" + framework + "-" + active + ".txt"
      )
      if (!response.ok) throw Error()
      const copied = await copyToClipboard(await response.text())
      setFeedback(copied ? "Copied" : "Copy failed")
    } catch {
      setFeedback("Copy failed")
    }
  }

  return (
    <>
      <button
        className={styles.trigger}
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-label="Search documentation"
      >
        <IconSearch aria-hidden="true" size={17} />
        <span>Search...</span>
        <span>Search documentation...</span>
      </button>
      <dialog
        className={styles.dialog}
        ref={dialog}
        aria-label="Search SpanUI"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            const box = event.currentTarget.getBoundingClientRect()
            if (
              event.clientX < box.left ||
              event.clientX > box.right ||
              event.clientY < box.top ||
              event.clientY > box.bottom
            )
              event.currentTarget.close()
          }
        }}
        onKeyDown={(event) => {
          const input = field.current
          if (
            component &&
            input &&
            event.target === input &&
            (event.ctrlKey || event.metaKey) &&
            event.key.toLowerCase() === "c" &&
            input.selectionStart === input.selectionEnd
          ) {
            event.preventDefault()
            void copyComponent()
          }
        }}
      >
        <Command className={styles.command}>
          <label>
            <IconSearch aria-hidden="true" size={16} />
            <input
              ref={field}
              role="combobox"
              aria-controls={resultsId}
              aria-expanded="true"
              aria-label="Search documentation"
              placeholder="Search documentation..."
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <div id={resultsId} role="listbox" aria-label="Search results">
            {pageGroup("Pages", links)}
            <div role="group" aria-label="Components">
              {items.map(({ name, title, href }) => (
                <Link
                  key={href}
                  href={href}
                  tabIndex={-1}
                  role="option"
                  data-value={name}
                  onClick={() => dialog.current?.close()}
                >
                  <span className={styles.circle} aria-hidden="true" />
                  {title}
                </Link>
              ))}
            </div>
            {pageGroup("Layouts", layoutPages)}
            <div
              role="group"
              aria-label="Search Results"
              className={styles.matches}
            >
              {items.map(({ name, title, href }) => (
                <Link
                  key={href}
                  href={href + "#usage"}
                  tabIndex={-1}
                  role="option"
                  data-value={name}
                  data-search-only=""
                  data-keywords={standaloneDescriptions[name]}
                  onClick={() => dialog.current?.close()}
                >
                  <span>
                    {title} — {standaloneDescriptions[name]}
                  </span>
                </Link>
              ))}
            </div>
            <div role="group" aria-label="Blog">
              {posts.map(({ title, href, category }) => (
                <Link
                  key={href}
                  href={href}
                  role="option"
                  tabIndex={-1}
                  data-value=""
                  data-keywords={category}
                  onClick={() => dialog.current?.close()}
                >
                  <IconArrowRight size={16} aria-hidden="true" />
                  {title}
                </Link>
              ))}
            </div>
            <div data-empty="" hidden role="status">
              No results found.
            </div>
          </div>
        </Command>
        <footer>
          <kbd aria-label="Enter">
            <IconArrowBack size={12} />
          </kbd>
          Go to Page
          {component && (
            <button
              type="button"
              onClick={copyComponent}
              aria-label="Copy component"
            >
              <kbd>{mac ? "⌘" : "Ctrl"}</kbd>
              <kbd>C</kbd>
              <span aria-live="polite">
                {feedback ||
                  "Copy " + component + "." + frameworks[framework].extension}
              </span>
            </button>
          )}
        </footer>
      </dialog>
    </>
  )
}
