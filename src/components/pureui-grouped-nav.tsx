import * as React from "react"
import Link from "@/components/site-link"
import { frameworkOf } from "@pureui/navigation"
import { navigationSections, type NavItem } from "@pureui/navigation-groups"
import { ArrowDownAZ, ChevronRight, ListTree } from "lucide-react"

type Section = keyof typeof navigationSections
type Preferences = {
  view: "grouped" | "az"
  expanded: string[]
}
const defaults: Preferences = { view: "grouped", expanded: [] }
const views = [
  {
    mode: "grouped",
    label: "Grouped",
    title: "Group by category",
    Icon: ListTree,
  },
  {
    mode: "az",
    label: "A–Z",
    title: "Sort alphabetically (A–Z)",
    Icon: ArrowDownAZ,
  },
] as const

export function useNavigationPreferences(section: Section) {
  const storageKey =
    section === "layouts"
      ? "pureui:layout-navigation"
      : "pureui:component-navigation"
  const [saved, setSaved] = React.useState<Preferences | null>(null)
  React.useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey) ?? "null")
      setSaved({
        view: data?.view === "az" ? "az" : "grouped",
        expanded: Array.isArray(data?.expanded)
          ? data.expanded.filter((key: unknown) => typeof key === "string")
          : [],
      })
    } catch {
      setSaved(defaults)
    }
    // The mobile layout browser and desktop sidebar can be mounted together.
    function sync(event: Event) {
      setSaved((event as CustomEvent<Preferences>).detail)
    }
    window.addEventListener(storageKey, sync)
    return () => window.removeEventListener(storageKey, sync)
  }, [storageKey])

  function save(next: Preferences) {
    window.dispatchEvent(new CustomEvent(storageKey, { detail: next }))
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      // Navigation still works when storage is disabled.
    }
  }
  return {
    section,
    preferences: saved ?? defaults,
    ready: saved !== null,
    save,
  }
}

type Props = ReturnType<typeof useNavigationPreferences> & {
  path: string
  framework: "react" | "vue"
}

export function GroupedNavigation({
  section,
  preferences,
  ready,
  save,
  path,
  framework,
}: Props) {
  const { view, expanded } = preferences
  const { title, orderLabel, items, groups } = navigationSections[section]
  const prefix = "/docs/" + section + "/" + framework + "/"
  const current = path.startsWith(prefix) ? path.slice(prefix.length) : ""
  // A user can close the active branch until the next navigation. Only manual
  // expansions persist, so browsing doesn't gradually open every category.
  const [closed, setClosed] = React.useState<string[]>([])
  function disclosure(key: string, active: boolean) {
    const open = expanded.includes(key) || (active && !closed.includes(key))
    return {
      "aria-expanded": open,
      disabled: !ready,
      onClick() {
        setClosed(open ? [...closed, key] : closed.filter((id) => id !== key))
        save({
          view,
          expanded: open
            ? expanded.filter((id) => id !== key)
            : [...expanded, key],
        })
      },
    }
  }

  function link(item: NavItem, parent?: string) {
    return (
      <Link
        key={item.name}
        href={prefix + item.name}
        aria-current={current === item.name ? "page" : undefined}
        aria-label={parent ? item.title : undefined}
        className="block min-w-0 flex-1 rounded-md px-2 py-2 text-[13px] leading-5 text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-foreground lg:py-1"
      >
        {parent ? item.title.slice(parent.length + 1) : item.title}
      </Link>
    )
  }
  const chevron = (
    <ChevronRight
      aria-hidden="true"
      size={14}
      className="shrink-0 text-muted-foreground group-aria-expanded:rotate-90 motion-safe:transition-transform"
    />
  )
  return (
    <section aria-label={title} className="mt-2 lg:mt-5">
      <div className="sticky top-(--header-height) z-10 mb-1 flex items-center justify-between bg-background py-1 pl-2 lg:top-0">
        <h2 className="text-xs font-medium text-muted-foreground">{title}</h2>
        <div
          role="group"
          aria-label={orderLabel}
          className="flex rounded-md bg-muted p-0.5"
        >
          {views.map(({ mode, label, title, Icon }) => (
            <button
              type="button"
              key={mode}
              title={title}
              aria-label={label}
              disabled={!ready}
              aria-pressed={view === mode}
              onClick={() => {
                if (view === mode) return
                setClosed([])
                save({ ...preferences, view: mode })
              }}
              className="grid size-7 place-items-center rounded-sm text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-xs lg:size-[22px]"
            >
              <Icon size={14} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      {view === "az"
        ? items.map((item) => link(item))
        : groups.map((group) => {
            const active = group.items.some(
              (item) =>
                item.name === current ||
                item.parts.some((part) => part.name === current)
            )
            const toggle = disclosure(group.title, active)
            return (
              <div key={group.title}>
                <button
                  type="button"
                  {...toggle}
                  className="group flex w-full items-center justify-between rounded-md px-2 py-2.5 text-left text-[13px] font-medium hover:bg-muted lg:py-1.5"
                >
                  {group.title}
                  {chevron}
                </button>
                <div
                  hidden={!toggle["aria-expanded"]}
                  className="my-1 ml-2 border-l pl-2"
                >
                  {group.items.map((item) => {
                    if (!item.parts.length) return link(item)
                    const parts = disclosure(
                      item.name,
                      item.parts.some((part) => part.name === current)
                    )
                    return (
                      <div key={item.name}>
                        <div className="flex items-center gap-1">
                          {link(item)}
                          <button
                            type="button"
                            {...parts}
                            aria-label={item.title + " parts"}
                            className="group grid size-7 shrink-0 place-items-center rounded-md hover:bg-muted"
                          >
                            {chevron}
                          </button>
                        </div>
                        <div
                          hidden={!parts["aria-expanded"]}
                          className="my-1 ml-2 border-l pl-2"
                        >
                          {item.parts.map((part) => link(part, item.title))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
    </section>
  )
}

export function MobileLayoutNavigation({ path }: { path: string }) {
  const navigation = useNavigationPreferences("layouts")
  return (
    <details className="lg:hidden" key={path}>
      <summary className="cursor-pointer text-sm font-medium">
        Browse layouts
      </summary>
      <GroupedNavigation
        framework={frameworkOf(path)}
        path={path}
        {...navigation}
      />
    </details>
  )
}
