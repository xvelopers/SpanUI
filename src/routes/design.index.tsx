import { createFileRoute } from "@tanstack/react-router"
import { useState, type FormEvent } from "react"
import { ArrowRight, Link2, LoaderCircle } from "lucide-react"
import { designHead } from "@/lib/design-head"
import Link from "@/components/site-link"
import { designs, type Design } from "@/lib/designs"
import { StudyCard } from "@/components/design-art"
import { DesignStudy } from "@/components/design-study"
import s from "@/styles/design.module.css"

export const Route = createFileRoute("/design/")({
  head: () => designHead(),
  component: DesignGallery,
})

const categories = ["All", ...new Set(designs.map((d) => d.category!))]
function DesignGallery() {
  const [category, filter] = useState("All")
  const [url, setUrl] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [result, setResult] = useState<Design>()
  async function extract(value: string) {
    if (busy) return
    setBusy(true)
    setError("")
    try {
      const response = await fetch("/api/extract-theme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: value.trim() }),
        signal: AbortSignal.timeout(16000),
      })
      const data = await response.json()
      if (!response.ok) {
        setError(data.error)
        return
      }
      setResult(data)
      window.scrollTo(0, 0)
    } catch {
      setError("Couldn’t reach the extractor. Please try again.")
    } finally {
      setBusy(false)
    }
  }
  if (result)
    return <DesignStudy design={result} reset={() => setResult(undefined)} />
  return (
    <div className={s.page} data-not-typeset>
      <section className={s.hero}>
        <h1>Website to design system</h1>
        <p>
          Extract colors, fonts and spacing from a URL. Try them on real SpanUI
          components.
        </p>
        <form
          className={s.form}
          onSubmit={(event: FormEvent) => {
            event.preventDefault()
            void extract(url)
          }}
        >
          <Link2 size={20} />
          <input
            aria-label="Website URL"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
            maxLength={1500}
            placeholder="Enter a website URL"
            value={url}
            readOnly={busy}
            onChange={(e) => {
              setUrl(e.target.value)
              setError("")
            }}
          />
          <button className={s.primary} disabled={busy}>
            {busy ? (
              <>
                <LoaderCircle className={s.spin} size={16} />
                Extracting
              </>
            ) : (
              <>
                Extract <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
        {error ? (
          <p role="alert" className={s.error}>
            {error}
          </p>
        ) : (
          <div className={s.try}>
            Try{" "}
            {["stripe.com", "linear.app", "vercel.com"].map((site) => (
              <button
                type="button"
                disabled={busy}
                key={site}
                onClick={() => {
                  setUrl(site)
                  void extract(site)
                }}
              >
                {site}
              </button>
            ))}
          </div>
        )}
      </section>
      <div className={s.toolbar}>
        <h2>Design gallery</h2>
        <div className={s.filters}>
          {categories.map((c) => (
            <button
              key={c}
              aria-pressed={category === c}
              onClick={() => filter(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className={s.grid}>
        {designs
          .filter((d) => category === "All" || d.category === category)
          .map((d) => (
            <StudyCard key={d.domain} design={d} />
          ))}
      </div>
      <section className={s.questions}>
        <h2>About the design system extractor</h2>
        <details>
          <summary>What can I extract from a website URL?</summary>
          <p>
            Enter a public website URL to find colors, font families, spacing
            and corner radii. SpanUI matches styles to headings, buttons and
            cards in the page’s HTML and CSS. Styles added by JavaScript may be
            missing.
          </p>
        </details>
        <details>
          <summary>How do I use the theme in my project?</summary>
          <p>
            Choose Customize to adjust the theme in{" "}
            <Link href="/create">SpanUI Create</Link>. Select React, Vue,
            Svelte, Angular or HTML in the header and download the ZIP. The{" "}
            <Link href="/docs/theming">theming guide</Link> explains how to use
            the CSS variables. DESIGN.md summarizes the colors, typography and
            spacing for your coding assistant.
          </p>
        </details>
        <details>
          <summary>Does my URL become a public gallery page?</summary>
          <p>
            No. The server fetches the public page to estimate its styles. Your
            result stays in this tab until you reload or start another scan.
            SpanUI publishes only its own independent brand studies in the
            gallery.
          </p>
        </details>
      </section>
    </div>
  )
}
