import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import { useLocation, useNavigate } from "@tanstack/react-router"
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
  const navigate = useNavigate()
  const [saved, setSaved] = useState<Framework>(defaultFramework)
  // The homepage and shared guides have no framework segment in their URL.
  const shared =
    path === "/" ||
    path === comparisons.overview.href ||
    guides.some(({ name }) => path === (name ? "/docs/" + name : "/docs"))
  const current = shared ? null : frameworkOf(path)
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
