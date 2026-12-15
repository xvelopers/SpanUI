import { createFileRoute } from "@tanstack/react-router"
import { comparisons } from "@spanui/navigation"
import { readFileFromRoot } from "@/lib/read-file"
import { StandaloneExample } from "@/components/standalone-preview"
import { ComparisonGuide } from "@/components/comparison-guide"
import Link from "@/components/site-link"
import { articleHead } from "@/lib/head"

const { href, title } = comparisons.modest
export const Route = createFileRoute("/compare/modest-ui")({
  head: () =>
    articleHead(
      href,
      title,
      "Compare CSS-only styling, editable components and table behavior in SpanUI and Modest UI for HTML, React, Vue, Svelte and Angular."
    ),
  loader: () => readFileFromRoot("public/standalone/html-data-table.txt"),
  component: Comparison,
})

function Comparison() {
  const code = Route.useLoaderData()
  return (
    <ComparisonGuide page="modest" title={title}>
      <p>
        Choose <a href="https://modest-ui.com/">Modest UI</a> if you already
        have semantic HTML and want a themeable stylesheet for any framework.
        Choose SpanUI if you want to copy a working interaction into React, Vue,
        Svelte, Angular or HTML and edit its source.
      </p>
      <h2>What do you get?</h2>
      <div className="comparison-wrap">
        <table className="comparison-table">
          <thead>
            <tr>
              <th scope="col">Feature</th>
              <th scope="col">SpanUI</th>
              <th scope="col">Modest UI</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Setup</th>
              <td>
                Copy a file, use the <Link href="/docs/installation">CLI</Link>{" "}
                or load the optional <Link href="/docs/css">CSS baseline</Link>.
              </td>
              <td>
                Load CSS through npm or a CDN. Wrap native HTML in{" "}
                <code>.mdst-ui</code>.
              </td>
            </tr>
            <tr>
              <th scope="row">Tabs</th>
              <td>
                The <Link href="/docs/components/html/tabs">HTML snippet</Link>{" "}
                includes the script that switches panels.
              </td>
              <td>
                The <a href="https://modest-ui.com/tabs/">tabs demo</a> shows
                how to connect your own script to the CSS states.
              </td>
            </tr>
            <tr>
              <th scope="row">Themes</th>
              <td>
                <Link href="/create">SpanUI Create</Link> exports theme CSS and
                component files.
              </td>
              <td>
                The <a href="https://modest-ui.com/theme/">theme playground</a>{" "}
                exports CSS variables.
              </td>
            </tr>
            <tr>
              <th scope="row">Coding assistants</th>
              <td>
                Use the <Link href="/docs/mcp">MCP server</Link> or{" "}
                <a href="/llms.txt">llms.txt</a>.
              </td>
              <td>
                Use the starter prompt and{" "}
                <a href="https://modest-ui.com/llms.txt">llms.txt</a>.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>Try a sortable table</h2>
      <p>
        The <a href="https://modest-ui.com/table/">Modest UI table</a> provides
        responsive layouts and styles. You supply sorting and pagination.
        SpanUI’s CSS-only option also leaves behavior to you. The full Data
        Table includes those controls.
      </p>
      <p>
        Click a column heading to sort, then filter the rows by project name.
      </p>
      <StandaloneExample
        highlight
        singleFile
        code={code}
        title="Interactive projects table"
        height={360}
        src="/standalone/html-data-table.html"
      />
      <p>
        Get the source for{" "}
        <Link href="/docs/components/react/data-table">React</Link>,{" "}
        <Link href="/docs/components/vue/data-table">Vue</Link>,{" "}
        <Link href="/docs/components/svelte/data-table">Svelte</Link>,{" "}
        <Link href="/docs/components/angular/data-table">Angular</Link> or{" "}
        <Link href="/docs/components/html/data-table">HTML</Link>.
      </p>
    </ComparisonGuide>
  )
}
