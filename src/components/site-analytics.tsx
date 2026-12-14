import { useEffect, useState } from "react"
import { useRouterState } from "@tanstack/react-router"
import { Button } from "@spanui/react/button"

const measurementId = "G-J12BGXM5XX"
const preference = "spanui:analytics"
type Choice = "allow" | "decline"

declare global {
  interface Window {
    dataLayer?: IArguments[]
    "ga-disable-G-J12BGXM5XX"?: boolean
  }
}

// gtag.js consumes the arguments object for each queued command.
function tag(..._args: unknown[]) {
  window.dataLayer ??= []
  window.dataLayer.push(arguments)
}

let started = false
let previous = ""
function pageView(path: string) {
  const page = location.origin + path
  if (page === previous) return
  const referrer =
    previous || (document.referrer ? new URL(document.referrer).origin : "")
  const details = {
    page_location: page,
    page_referrer: referrer,
    page_title: document.title,
  }
  window["ga-disable-G-J12BGXM5XX"] = false
  if (!started) {
    started = true
    tag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    })
    // The SpanUI Google tag also disables automatic page views at startup.
    tag("set", details)
    tag("js", new Date())
    tag("config", measurementId, {
      ...details,
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: "none",
      cookie_flags: "SameSite=Lax;Secure",
    })
    const script = document.createElement("script")
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId
    script.async = true
    script.referrerPolicy = "no-referrer"
    document.head.append(script)
  } else {
    tag("set", details)
    if (!previous) tag("consent", "update", { analytics_storage: "granted" })
  }
  tag("event", "page_view", { ...details, send_to: measurementId })
  previous = page
}

function stopAnalytics() {
  window["ga-disable-G-J12BGXM5XX"] = true
  if (started && previous)
    tag("consent", "update", { analytics_storage: "denied" })
  previous = ""
  try {
    for (const name of ["_ga", "_ga_" + measurementId.slice(2)]) {
      const expired = name + "=; Path=/; Max-Age=0; Secure; SameSite=Lax"
      document.cookie = expired
      document.cookie = expired + "; Domain=" + location.hostname
    }
  } catch {
    // Browsers can deny cookie access even when storage is available.
  }
}

function readChoice() {
  try {
    const saved = localStorage.getItem(preference)
    if (saved === "allow" || saved === "decline") return saved
  } catch {
    // When storage is blocked, remember only the current tab's choice.
  }
  return null
}

export function useSiteAnalytics() {
  // Wait for the new route and its document title before reporting a view.
  const path = useRouterState({
    select: (state) => state.resolvedLocation?.pathname,
  })
  const [choice, setChoice] = useState<Choice | null>()
  const [editing, setEditing] = useState(false)
  useEffect(() => {
    if (
      !import.meta.env.PROD ||
      location.origin !== "https://spanui.com" ||
      window.top !== window
    )
      return
    setChoice(readChoice())
    function sync(event: StorageEvent) {
      if (event.key !== preference && event.key !== null) return
      const next = readChoice()
      if (next !== "allow") stopAnalytics()
      setChoice(next)
      setEditing(false)
    }
    window.addEventListener("storage", sync)
    return () => window.removeEventListener("storage", sync)
  }, [])

  useEffect(() => {
    if (choice !== "allow" || !path) return
    const frame = requestAnimationFrame(() => pageView(path))
    return () => cancelAnimationFrame(frame)
  }, [choice, path])

  function choose(next: Choice) {
    if (next === "decline") stopAnalytics()
    try {
      localStorage.setItem(preference, next)
    } catch {
      // The visitor's decision still applies to this page.
    }
    setChoice(next)
    setEditing(false)
  }

  const settings = choice != null && (
    <button
      type="button"
      className="cookie-settings"
      aria-expanded={editing}
      onClick={() => setEditing(!editing)}
    >
      Cookie settings
    </button>
  )
  const notice = (choice === null || editing) && (
    <section className="analytics-notice" aria-label="Analytics cookies">
      <p>
        Allow Google Analytics cookies to help us see which SpanUI pages people
        use?{" "}
        <a
          href="https://policies.google.com/technologies/partner-sites"
          target="_blank"
          rel="noopener noreferrer"
        >
          How Google uses data
        </a>
      </p>
      <div>
        <Button size="sm" variant="outline" onClick={() => choose("decline")}>
          Decline
        </Button>
        <Button size="sm" variant="outline" onClick={() => choose("allow")}>
          Allow analytics
        </Button>
      </div>
    </section>
  )
  return { settings, notice }
}
