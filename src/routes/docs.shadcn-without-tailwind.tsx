import { createFileRoute } from "@tanstack/react-router"
import { comparisons } from "@spanui/navigation"
import { ComparisonGuide, Demo, loadDemo } from "@/components/comparison-guide"
import { BlogCode } from "@/components/blog-demos"
import Link from "@/components/site-link"
import { articleHead } from "@/lib/head"

const title = "Can you use shadcn without Tailwind CSS?"

export const Route = createFileRoute("/docs/shadcn-without-tailwind")({
  head: () =>
    articleHead(
      comparisons.react.href,
      title,
      "Learn which shadcn/ui styles need Tailwind and how to use a standalone React dialog with plain CSS, native focus handling and no extra UI packages."
    ),
  loader: () => loadDemo("react", "dialog", "close-button"),
  component: ReactGuide,
})

function ReactGuide() {
  const demo = Route.useLoaderData()
  return (
    <ComparisonGuide page="react" title={title}>
      <p>
        Yes, if you replace the Tailwind classes or ship their compiled CSS. The{" "}
        <a href="https://ui.shadcn.com/docs/installation/manual">
          standard shadcn/ui setup
        </a>{" "}
        uses Tailwind to generate styles. Copying the JSX alone into a plain CSS
        project leaves those classes without their rules.
      </p>
      <h2>Which parts do you want to keep?</h2>
      <p>
        If your app already uses a shadcn/ui dialog, keep its behavior and move
        its styles into your own stylesheet. Start with the overlay and panel,
        then check focus rings, open and closed states, and dark mode. CSS
        Modules can scope the new rules, but you still need to replace the
        utility classes.
      </p>
      <p>
        For a shadcn alternative without Tailwind, try SpanUI’s React dialog. It
        uses the browser’s <code>&lt;dialog&gt;</code> element. The React file
        includes its styles, trigger and close button. It needs neither a
        Tailwind build nor a separate dialog package.
      </p>
      <h2>Try a React dialog without Tailwind</h2>
      <p>
        Open the dialog, then press Escape. Focus returns to the button that
        opened it.
      </p>
      <Demo demo={demo} />
      <h2>Use your own content</h2>
      <p>
        In the{" "}
        <Link href="/docs/components/react/dialog">React Dialog docs</Link>,
        choose <strong>Copy component</strong>. Save it as{" "}
        <code>dialog.tsx</code> next to this file in a React 19 project.
      </p>
      <BlogCode file="OrderDetails.tsx" />
      <p>
        To change just the panel, add this rule to your app’s stylesheet. The
        native dialog keeps handling Escape and focus.
      </p>
      <BlogCode file="dialog.css" />
      <p>
        If you are switching an existing project, port one dialog first. Check
        each trigger, close action and controlled state before removing packages
        that other screens may still import. Browse the{" "}
        <Link href="/standalone/react">React component gallery</Link> for more
        examples.
      </p>
    </ComparisonGuide>
  )
}
