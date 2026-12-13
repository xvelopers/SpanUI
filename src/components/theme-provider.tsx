import * as React from "react"
type Theme = "light" | "dark"
const ThemeContext = React.createContext<{
  resolvedTheme: Theme
  setTheme: (theme: Theme) => void
} | null>(null)
export function useTheme() {
  const value = React.useContext(ThemeContext)
  if (!value) throw new Error("ThemeProvider is missing")
  return value
}
function apply(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark")
  document.documentElement.style.colorScheme = theme
}

function ThemeShortcut() {
  const { setTheme, resolvedTheme } = useTheme()

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (
        (e.key === "d" || e.key === "D") &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey
      ) {
        if (
          (e.target instanceof HTMLElement && e.target.isContentEditable) ||
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement ||
          e.target instanceof HTMLSelectElement
        ) {
          return
        }

        e.preventDefault()
        setTheme(resolvedTheme === "dark" ? "light" : "dark")
      }
    }

    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [resolvedTheme, setTheme])

  return null
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [resolvedTheme, setResolved] = React.useState<Theme>("light")
  const setTheme = React.useCallback((theme: Theme) => {
    apply(theme)
    setResolved(theme)
    try {
      localStorage.setItem("theme", theme)
    } catch {}
  }, [])
  React.useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    function sync() {
      let theme: Theme = media.matches ? "dark" : "light"
      try {
        const saved = localStorage.getItem("theme")
        if (saved === "light" || saved === "dark") theme = saved
      } catch {}
      apply(theme)
      setResolved(theme)
    }
    sync()
    media.addEventListener("change", sync)
    window.addEventListener("storage", sync)
    return () => {
      media.removeEventListener("change", sync)
      window.removeEventListener("storage", sync)
    }
  }, [])
  return (
    <ThemeContext.Provider value={{ resolvedTheme, setTheme }}>
      <ThemeShortcut />
      {children}
    </ThemeContext.Provider>
  )
}
