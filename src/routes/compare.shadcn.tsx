import { createFileRoute } from "@tanstack/react-router"
import { comparisons } from "@spanui/navigation"
import { ComparisonGuide, Demo, loadDemo } from "@/components/comparison-guide"
import Link from "@/components/site-link"
import { pageHead } from "@/lib/head"

const title = "SpanUI vs shadcn/ui"

export const Route = createFileRoute("/compare/shadcn")({
  head: () =>
    pageHead(
      comparisons.overview.href,
      title + " – Dependencies, CSS and Setup",
      "Compare how SpanUI and shadcn/ui handle styles, installation and component dependencies. Try a React carousel powered by CSS scroll snap."
    ),
  loader: () => loadDemo("react", "carousel", "size"),
  component: Comparison,
})

function Comparison() {
  const demo = Route.useLoaderData()
  return (
    <ComparisonGuide page="overview" title={title}>
      <p>
        Both projects give you source code you can edit. The main difference is
        what else your app needs when you copy a component. SpanUI includes CSS
        in the file. The standard shadcn/ui workflow uses Tailwind and installs
        packages according to the components you choose.
      </p>
      <h2>What goes into your project?</h2>
      <div className="my-5">
        <table className="w-full text-sm max-sm:[&_td]:px-1.5 max-sm:[&_th]:px-1.5 max-sm:[&_th]:text-xs">
          <thead>
            <tr>
              <th scope="col">Feature</th>
              <th scope="col">SpanUI</th>
              <th scope="col">shadcn/ui</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Setup</th>
              <td>
                Copy a TypeScript file or download a ZIP of local modules.
              </td>
              <td>
                Use the <a href="https://ui.shadcn.com/docs/cli">CLI</a> or copy
                files and install dependencies manually.
              </td>
            </tr>
            <tr>
              <th scope="row">Styling</th>
              <td>
                Embedded CSS with custom properties for colors and radii.
              </td>
              <td>
                <a href="https://ui.shadcn.com/docs/installation/manual">
                  Tailwind utilities
                </a>{" "}
                and shared theme styles.
              </td>
            </tr>
            <tr>
              <th scope="row">Dialog</th>
              <td>
                A native <code>&lt;dialog&gt;</code> with a local trigger and
                close button.
              </td>
              <td>
                Choose a component implementation such as{" "}
                <a href="https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default">
                  Base UI or Radix UI
                </a>
                .
              </td>
            </tr>
            <tr>
              <th scope="row">Vue</th>
              <td>Vue 3.5+ files alongside React 19 examples.</td>
              <td>
                See the separate{" "}
                <a href="https://shadcn-vue.com/">shadcn-vue project</a>.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>Compare a carousel</h2>
      <p>
        The{" "}
        <a href="https://ui.shadcn.com/docs/components/base/carousel">
          shadcn/ui carousel
        </a>{" "}
        uses Embla. If your product gallery needs looping or an existing Embla
        plugin, its API gives you those options. For a row of cards with
        previous and next buttons, SpanUI uses native scrolling and CSS scroll
        snap.
      </p>
      <p>
        Try the arrows, then open Code and find <code>flexBasis</code>. Each
        slide occupies 45% of the track, so the next card peeks into view.
      </p>
      <Demo demo={demo} />
      <h2>Which should you choose?</h2>
      <p>
        If your team already shares Tailwind tokens and uses the shadcn/ui CLI,
        keeping that setup lets new components follow your existing conventions.
        If your app uses plain CSS and you want to add a control without
        changing your build, try the{" "}
        <Link href="/docs/components/react/carousel">React carousel</Link> or
        its <Link href="/docs/components/vue/carousel">Vue version</Link>.
      </p>
      <p className="text-sm text-muted-foreground">
        We build SpanUI. Our <Link href="/docs#credits">design credits</Link>{" "}
        describe the work we adapted from shadcn/ui. The package comparisons
        here apply to the code you copy. This documentation site itself uses
        Tailwind.
      </p>
    </ComparisonGuide>
  )
}
