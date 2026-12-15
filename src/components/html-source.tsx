import { addCommand } from "./cli-command"
import { ComponentInstallation } from "./component-installation"
import { useId, useState } from "react"
import { SegmentedControl } from "@spanui/react/segmented-control"
import { Inline } from "@/generated/layouts/inline"
import { readFileFromRoot } from "@/lib/read-file"
import { CopySource, StandalonePreview } from "./standalone-preview"
import {
  Code,
  ComponentExamples,
  exampleToc,
  readExamples,
} from "./standalone-source"

export const htmlToc = (examples: Awaited<ReturnType<typeof readExamples>>) => [
  { title: "Installation", url: "#installation", depth: 2 },
  { title: "Source files", url: "#usage", depth: 2 },
  ...exampleToc(examples),
]

export async function readHtml(name: string) {
  const path = "/standalone/html-" + name
  const read = (suffix: string) => readFileFromRoot("public" + path + suffix)
  const [code, modular, css, manifest, examples] = await Promise.all([
    read(".txt"),
    read("-modular.txt"),
    read("-css.txt"),
    read("-manifest.json"),
    readExamples("html", name),
  ])
  const { javascript, dependencies } = JSON.parse(manifest) as {
    dependencies: string[]
    javascript: boolean
  }
  const sources = [
    { label: "HTML", file: name + ".html", suffix: "-modular", code: modular },
    { label: "CSS", file: name + ".css", suffix: "-css", code: css },
  ]
  if (javascript)
    sources.push({
      label: "JavaScript",
      file: name + ".js",
      suffix: "-js",
      code: await read("-js.txt"),
    })
  sources.push({ label: "All", file: name + ".html", suffix: "", code })
  const raw =
    "# " +
    name +
    "\n\n## Installation\n\n### Command\n\n```sh\n" +
    addCommand(name) +
    "\n```\n\nTo override auto-detection, run this instead.\n\n```sh\n" +
    addCommand(name, "html") +
    "\n```\n\n### Manual\n\nPaste this snippet into the body of an HTML page.\n\n```html\n" +
    code +
    "```" +
    "\n\n## Examples\n" +
    examples
      .map(
        ({ title, suffix }) =>
          "\n- [" + title + "](" + path + "--" + suffix + ".html)"
      )
      .join("")
  return { name, path, code, sources, raw, javascript, examples, dependencies }
}

export function HtmlSource({
  data,
}: {
  data: Awaited<ReturnType<typeof readHtml>>
}) {
  const [index, setIndex] = useState(0)
  const group = useId()
  const [variant, setVariant] = useState("default")
  const picker = data.name === "color-picker"
  const current = data.sources[index]
  const snippet = picker
    ? data.code.replace(
        'data-variant="default"',
        'data-variant="' + variant + '"'
      )
    : data.code
  return (
    <>
      {picker && (
        <SegmentedControl aria-label="Picker style" size="sm">
          {[
            { title: "Default", suffix: "default" },
            ...data.examples.filter(({ suffix }) =>
              ["circle", "swatch", "inline"].includes(suffix)
            ),
          ].map(({ title, suffix }) => (
            <label key={title}>
              <input
                type="radio"
                name={group + "-variant"}
                checked={variant === suffix}
                onChange={() => setVariant(suffix)}
              />
              {title}
            </label>
          ))}
        </SegmentedControl>
      )}
      <StandalonePreview
        key={variant}
        framework="html"
        name={
          picker && variant !== "default"
            ? data.name + "--" + variant
            : data.name
        }
        file={data.name + ".html"}
        code={snippet}
      />
      <ComponentInstallation name={data.name} framework="html">
        <p>
          Copy the snippet and paste it into the <code>&lt;body&gt;</code> of
          your page.{" "}
          {data.javascript
            ? "Keep the included script immediately after the markup."
            : "It includes all the CSS and needs no JavaScript."}
        </p>
        <CopySource key={variant} source={snippet} label="Copy HTML snippet" />
      </ComponentInstallation>
      {picker && (
        <p>
          Set <code>data-variant</code> to <code>circle</code>,{" "}
          <code>swatch</code> or <code>inline</code>. Choose a style above to
          copy its markup. For the browser picker, change the input type from{" "}
          <code>hidden</code> to <code>color</code>.
        </p>
      )}
      <h2 id="usage">Source files</h2>
      <p>
        Download the ZIP and open <code>{data.name}.html</code> in a browser.
        Keep the files together, or choose <strong>All</strong> for a single
        snippet.
      </p>
      <Inline gap="sm" justify="between">
        <SegmentedControl aria-label="Source files" size="sm">
          {data.sources.map(({ label }, i) => (
            <label key={label}>
              <input
                type="radio"
                name={group}
                checked={index === i}
                onChange={() => setIndex(i)}
              />
              {label}
            </label>
          ))}
        </SegmentedControl>
        <a download href={data.path + ".zip"}>
          Download ZIP
        </a>
      </Inline>
      <Code
        key={current.suffix}
        file={current.file}
        path={data.path + current.suffix}
        code={current.code}
      />
      <ComponentExamples examples={data.examples} path={data.path} html />
    </>
  )
}
