import { IconArrowRight, IconArrowUpRight } from "@tabler/icons-react"
import { version } from "../../packages/cli/package.json"
import { CliCommand, initCommand } from "@/components/cli-command"
import { Inline } from "@/generated/layouts/inline"
import "@/components/home/hero.css"
import { createFileRoute } from "@tanstack/react-router"
import { pageHead } from "@/lib/head"
import Link from "@/components/site-link"
import { frameworkIds, frameworks } from "@spanui/frameworks"
import logoStyles from "@/components/spanui-framework-switcher.module.css"
import { useFramework } from "@/components/framework-provider"
import { Showcase } from "@/components/home/showcase"
import "@/components/home/showcase.css"

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "/",
      "React, Vue, Svelte, Angular & HTML Components Without Tailwind",
      "Copy and paste 100+ components for React, Vue, Svelte, Angular and HTML without Tailwind CSS. Each file includes its own styles."
    ),
  component: Home,
})

function Home() {
  const { framework } = useFramework()
  return (
    <div className="home-page">
      <section className="home-intro">
        <div className="hero">
          <div className="hero-install">
            <Link
              className="hero-version"
              href={`https://github.com/xvelopers/SpanUI/releases/tag/cli-v${version}`}
              aria-label={`SpanUI v${version} release notes`}
            >
              v{version}
              <IconArrowUpRight size={13} aria-hidden="true" />
            </Link>
            <CliCommand command={initCommand} />
          </div>
          <h1 className="hero-title">
            <span className="hero-line">
              UI components for{" "}
              <span className="hero-frameworks">
                {frameworkIds.map((id, index) => (
                  <Link
                    key={id}
                    href={"/standalone/" + id}
                    className="hero-framework"
                    aria-label={frameworks[id].label}
                    style={{ animationDelay: index * 100 + "ms" }}
                  >
                    <span
                      className={logoStyles.logo}
                      data-framework={id}
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </span>
            </span>
            <span className="hero-subtitle">
              No Tailwind. <span>No extra dependencies.</span>
            </span>
          </h1>
          <p className="hero-description">
            Copy and paste 100+ components built with plain CSS and native
            browser APIs. The code is yours to customize.
          </p>
          <Inline gap="sm" className="hero-actions">
            <Link href="/docs/installation" className="hero-primary">
              Get Started
              <IconArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href={"/standalone/" + framework} className="hero-secondary">
              View Components
            </Link>
          </Inline>
        </div>
      </section>
      <Showcase />
    </div>
  )
}
