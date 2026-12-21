import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import { useHydrated, useLocation, useNavigate } from "@tanstack/react-router"
import {
  comparisons,
  frameworkOf,
  frameworkPath,
  guides,
} from "@spanui/navigation"

import {
  defaultFramework,
  isFramework,
  type Framework,
} from "@spanui/frameworks"

const FrameworkContext = createContext<{
  framework: Framework
  selectFramework: (target: Framework) => void
} | null>(null)

export function FrameworkProvider({ children }: { children: ReactNode }) {
  const path = useLocation({ select: (location) => location.pathname })
  const hydrated = useHydrated()
  const presetFramework = useLocation({
    select: (location) =>
      location.pathname === "/create"
        ? new URLSearchParams(location.searchStr).get("framework")
        : null,
  })
  const navigate = useNavigate()
  const [saved, setSaved] = useState<Framework>(defaultFramework)
  // The homepage and shared guides have no framework segment in their URL.
  const shared =
    path === "/" ||
    path === "/templates" ||
    path === "/design" ||
    path.startsWith("/design/") ||
    path === "/blog" ||
    path.startsWith("/blog/") ||
    path === comparisons.modest.href ||
    path === comparisons.overview.href ||
    guides.some(({ name }) => path === (name ? "/docs/" + name : "/docs"))
  const current =
    path === "/create"
      ? hydrated && isFramework(presetFramework)
        ? presetFramework
        : null
      : shared
        ? null
        : frameworkOf(path)
  function remember(target: Framework) {
    setSaved(target)
    try {
      localStorage.setItem("spanui:framework", target)
    } catch {
      // The in-memory choice still works with blocked storage.
    }
  }
  useEffect(() => {
    if (current) return remember(current)
    try {
      const preference = localStorage.getItem("spanui:framework")
      setSaved(isFramework(preference) ? preference : defaultFramework)
    } catch {
      /* Keep the current in-memory choice. */
    }
  }, [current])

  function selectFramework(target: Framework) {
    if (path === "/create") {
      remember(target)
      void navigate({
        to: "/create",
        search: (prev) => ({ ...prev, framework: target }),
        replace: true,
        resetScroll: false,
      })
      return
    }
    if (shared) return remember(target)
    if (target !== current)
      void navigate({
        to: frameworkPath(path, target),
        search: true,
        hash: true,
      })
  }

  return (
    <FrameworkContext.Provider
      value={{ framework: current ?? saved, selectFramework }}
    >
      {children}
    </FrameworkContext.Provider>
  )
}

export function useFramework() {
  const context = useContext(FrameworkContext)
  if (!context) throw Error("FrameworkProvider is missing")
  return context
}
