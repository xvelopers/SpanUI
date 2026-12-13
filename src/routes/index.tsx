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
      "React & Vue Components Without Tailwind",
      `Copy and paste ${components.length} React and Vue components without Tailwind CSS. Each TypeScript file includes its own styles and needs only your framework.`
    ),
  component: Home,
})

function Home() {
  const { framework } = useFramework()
  return (
    <div className="flex flex-1 flex-col">
      <section className="container-wrapper">
        <div className="container flex flex-col items-center gap-2 px-6 py-8 text-center md:pt-16 md:pb-8 lg:pt-20 lg:pb-12 xl:gap-4">
          <Link
            href={"/docs/components/" + framework + "/trace"}
            className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-[3px] text-xs font-medium hover:bg-muted/70"
          >
            Trace, Code Block and Chat <IconArrowRight size={12} />
          </Link>
          <h1 className="max-w-4xl text-3xl font-semibold tracking-tight text-balance text-primary lg:leading-[1.1] xl:text-5xl xl:tracking-tighter">
            <span className="block">Beautiful components.</span> No Tailwind.{" "}
            <span className="block sm:inline">No extra dependencies.</span>
          </h1>
          <p className="max-w-2xl text-base text-balance sm:text-lg">
            Copy and paste {components.length} React and Vue components built
            with plain CSS and native browser APIs. The code is yours to
            customize.
          </p>
          <div className="flex w-full flex-wrap items-center justify-center gap-2 pt-2 text-sm font-medium">
            <Link
              href="/docs/installation"
              className="inline-flex h-[35px] items-center rounded-full bg-primary px-[13px] text-primary-foreground hover:bg-primary/85"
            >
              Get Started
            </Link>
            <Link
              href={"/standalone/" + framework}
              className="inline-flex h-9 items-center rounded-full bg-muted px-[13px] hover:bg-muted/70"
            >
              View Components
            </Link>
          </div>
          <Link
            className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
            href={comparisons.overview.href}
          >
            Compare SpanUI with shadcn/ui
          </Link>
        </div>
      </section>
      <Showcase />
    </div>
  )
}
