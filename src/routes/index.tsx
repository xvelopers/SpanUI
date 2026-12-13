import { Inline } from "@/generated/layouts/inline"
import "@/components/home/hero.css"
import { createFileRoute } from "@tanstack/react-router"
import { IconArrowRight } from "@tabler/icons-react"
import { pageHead } from "@/lib/head"
import { comparisons, components } from "@spanui/navigation"
import Link from "@/components/site-link"
import { useFramework } from "@/components/framework-provider"
import { Showcase } from "@/components/home/showcase"
import "@/components/home/showcase.css"

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "/",
      "React, Vue & HTML Components Without Tailwind",
      `Copy and paste ${components.length} components for React, Vue and HTML without Tailwind CSS. Each file includes its own styles.`
    ),
  component: Home,
})

function Home() {
  const { framework } = useFramework()
  return (
    <div className="home-page">
      <section className="home-intro">
        <div className="hero">
          <Link
            href={"/docs/components/" + framework + "/trace"}
            className="hero-news"
          >
            Trace, Code Block and Chat <IconArrowRight size={12} />
          </Link>
          <h1 className="hero-title">
            <span className="hero-line">Beautiful components.</span> No
            Tailwind.{" "}
            <span className="hero-ending">No extra dependencies.</span>
          </h1>
          <p className="hero-description">
            Copy and paste {components.length} components for React, Vue and
            HTML built with plain CSS and native browser APIs. The code is yours
            to customize.
          </p>
          <Inline gap="sm" className="hero-actions">
            <Link href="/docs/installation" className="hero-primary">
              Get Started
            </Link>
            <Link href={"/standalone/" + framework} className="hero-secondary">
              View Components
            </Link>
          </Inline>
          <Link className="hero-compare" href={comparisons.overview.href}>
            Compare SpanUI with shadcn/ui
          </Link>
        </div>
      </section>
      <Showcase />
    </div>
  )
}
