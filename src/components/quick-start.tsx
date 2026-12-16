import { frameworks } from "@spanui/frameworks"
import { useFramework } from "./framework-provider"
import { CopyButton } from "./copy-button"

export function Sample({ code }: { code: string }) {
  return (
    <div data-not-typeset className="guide-snippet">
      <CopyButton key={code} value={code} aria-label="Copy snippet" />
      <pre className="snippet-body">
        <code>{code}</code>
      </pre>
    </div>
  )
}

export function StarterPrompt() {
  const { framework } = useFramework()
  const { label, version } = frameworks[framework]
  const prompt = [
    "Build a searchable projects table in " +
      label +
      (version ? " " + version : "") +
      " using SpanUI.",
    "Use the SpanUI MCP server to look up data-table and read its source and examples for " +
      framework +
      ". If MCP is unavailable, see https://spanui.com/docs/components/" +
      framework +
      "/data-table.",
    "Reuse existing local components. Keep the included CSS and keyboard behavior. Add no Tailwind dependencies.",
    "Verify filtering, column sorting and pagination.",
  ].join(" ")
  return (
    <div data-not-typeset className="guide-snippet">
      <CopyButton
        key={framework}
        value={prompt}
        aria-label="Copy starter prompt"
      />
      <pre
        className="snippet-body"
        style={{
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
          paddingRight: "3.25rem",
        }}
      >
        <code>{prompt}</code>
      </pre>
    </div>
  )
}

export const cssCdnUrl =
  "https://cdn.jsdelivr.net/gh/xvelopers/SpanUI@main/components/spanui.min.css"
export const sampleForm = `<section class="span-ui">
  <article>
    <form>
      <label>Email
        <input type="email" placeholder="you@example.com" required>
      </label>
      <label>Role
        <select><option>Editor</option><option>Viewer</option></select>
      </label>
      <button>Invite teammate</button>
    </form>
  </article>
</section>`
