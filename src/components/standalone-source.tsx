import { addCommand } from "./cli-command"
import { ComponentInstallation } from "./component-installation"
import { frameworks, type Framework } from "@spanui/frameworks"
import Link from "@/components/site-link"
import { standalone } from "@spanui/catalog"

import { CodeBody } from "./spanui-code"
import { readFileFromRoot } from "@/lib/read-file"

import { CopyButton } from "./copy-button"
import {
  ExportActions,
  StandaloneExample,
  StandalonePreview,
} from "./standalone-preview"

type Example = {
  title: string
  suffix: string
  height: number
  code: string
  parts: string[]
  helpers?: string[]
}

export async function readPageExamples(
  framework: Framework
): Promise<Array<Omit<Example, "suffix"> & { parts: string[]; name: string }>> {
  return JSON.parse(
    await readFileFromRoot("public/standalone/" + framework + "-pages.json")
  )
}

export async function readExamples(
  framework: Framework,
  name: string
): Promise<Example[]> {
  return JSON.parse(
    await readFileFromRoot(
      "public/standalone/" + framework + "-" + name + ".json"
    )
  )
}

export const exampleToc = (examples: Example[]) => [
  ...(examples.length
    ? [{ title: "Examples", url: "#examples", depth: 2 }]
    : []),
  ...examples.map(({ title, suffix }) => ({
    title,
    url: "#example-" + suffix,
    depth: 3,
  })),
]

export const standaloneToc = (examples: Example[]) => [
  { title: "Installation", url: "#installation", depth: 2 },
  { title: "Usage", url: "#usage", depth: 2 },
  ...exampleToc(examples),
  { title: "API Reference", url: "#api-reference", depth: 2 },
]

export async function readStandalone(
  {
    name,
    framework,
  }: {
    name: string
    framework: Framework
  },
  withExamples = false
) {
  const { extension: ext, label, version } = frameworks[framework]
  const file = name + "." + ext
  const demo = name + ".demo." + ext
  const path = "/standalone/" + framework + "-" + name
  const [code, example, manifest, modular, metadata, iconManifest] =
    await Promise.all([
      readFileFromRoot("public" + path + ".txt"),
      readFileFromRoot("public" + path + "-demo.txt"),
      readFileFromRoot("public" + path + "-manifest.json"),
      readFileFromRoot("public" + path + "-modular.txt"),
      readFileFromRoot("public" + path + "-api.json"),
      readFileFromRoot("public/standalone/" + framework + "-icon-index.json"),
    ])
  const { dependencies, parts }: { dependencies: string[]; parts: string[] } =
    JSON.parse(manifest)
  const {
    family,
    usage,
    guide,
    schema,
  }: {
    usage?: string
    guide?: string
    schema?: {
      properties: Record<
        string,
        { type: string; default: unknown; bindable: boolean }
      >
    }
    family?: {
      name: string
      rule: string
      archive: string
      members: string[]
      import: string
    }
  } = JSON.parse(metadata)
  const iconIndex = JSON.parse(iconManifest)
  const key = framework + "-" + name
  const localFiles = (parts: string[], id: string) => [
    ...parts.map((part) => part + "." + ext),
    ...(iconIndex[id] ? ["icons.ts"] : []),
  ]
  const api = usage ?? standalone[name]
  const examples = withExamples ? await readExamples(framework, name) : []
  const installation =
    "Save the source below as src/spanui/components/" +
    file +
    " in your " +
    label +
    " " +
    version +
    " project. The styles are included."
  const raw = [
    "# " + name,
    "## Installation",
    "### Command",
    "```sh",
    addCommand(name),
    "```",
    "To override auto-detection, run this instead.",
    "```sh",
    addCommand(name, framework),
    "```",
    "### Manual",
    installation,
    "```" + ext,
    code,
    "```",
    "## Usage",
    "Local files: " + localFiles(parts, key + "-demo").join(", "),
    "```" + ext,
    example,
    "```",
    ...(examples.length ? ["## Examples"] : []),
    ...examples.flatMap(({ title, code, parts, suffix }) => [
      "### " + title,
      "Local files: " + localFiles(parts, key + "--" + suffix).join(", "),
      "```" + ext,
      code,
      "```",
    ]),
    "## API Reference",
    api,
  ].join("\n")
  return {
    file,
    demo,
    code,
    example,
    examples,
    api,
    raw,
    guide,
    properties: guide ? Object.entries(schema?.properties ?? {}) : [],
    ext,
    name,
    framework,
    path,
    dependencies: localFiles(dependencies, key),
    demoIcons: Boolean(iconIndex[key + "-demo"]),
    family,
    parts,
    modular,
  }
}

export function Code({
  file,
  path,
  code,
}: {
  file: string
  path: string
  code: string
}) {
  return (
    <figure data-rehype-pretty-code-figure="" className="source-panel">
      <figcaption data-rehype-pretty-code-title="" className="source-header">
        {file}
      </figcaption>
      <CopyButton
        value={code}
        aria-label={"Copy " + file}
        className="copy-header"
      />
      <CodeBody key={path} path={path} code={code} />
    </figure>
  )
}

export function StandaloneSource({
  data,
}: {
  data: Awaited<ReturnType<typeof readStandalone>>
}) {
  return (
    <>
      <StandalonePreview
        name={data.name}
        framework={data.framework}
        file={data.file}
        code={data.code}
      />
      {data.name === "sidebar" &&
        (data.framework === "react" || data.framework === "vue") && (
          <p>
            For the collapsible navigation in sidebar-07, use{" "}
            <Link href={"/docs/layouts/" + data.framework + "/sidebar-provider"}>
              SidebarProvider
            </Link>{" "}
            with Sidebar. The provider handles the mobile drawer, keyboard
            shortcut and shared toggle state.
          </p>
        )}
      <ComponentInstallation name={data.name} framework={data.framework}>
        <p>
          Copy the code below into <code>src/spanui/components/{data.file}</code>.
          The styles are included.
        </p>
        <Code file={data.file} path={data.path} code={data.code} />
        {data.dependencies.length > 0 && (
          <>
            <p>
              To reuse {data.dependencies.join(", ")} across components, use the
              arrow next to Copy standalone and choose Copy modular. The ZIP
              includes all its imports.
            </p>
            <ExportActions code={data.modular} path={data.path} />
            <details>
              <summary className="mobile-summary">
                View modular component
              </summary>
              <Code
                file={data.file}
                path={data.path + "-modular"}
                code={data.modular}
              />
            </details>
          </>
        )}
        {data.family && (
          <details className="source-details">
            <summary className="mobile-summary">
              Grouped imports · {data.family.members.length} components
            </summary>
            <p>{data.family.rule}</p>
            <p>
              <a download href={data.family.archive}>
                Download grouped ZIP
              </a>{" "}
              and extract the <code>{data.family.name}/</code> and{" "}
              <code>spanui-parts/</code> folders next to your example. Keep the
              imports you use. Other families share the same parts folder.
            </p>
            <div className="anchored">
              <CopyButton
                value={data.family.import}
                aria-label="Copy grouped import"
                className="copy-header"
              />
              <pre className="source-command">
                <code>{data.family.import}</code>
              </pre>
            </div>
            <div className="source-links">
              {data.family.members
                .filter((id) => id !== data.name)
                .map((id) => (
                  <Link
                    key={id}
                    href={"/docs/components/" + data.framework + "/" + id}
                  >
                    {id}
                  </Link>
                ))}
            </div>
          </details>
        )}
      </ComponentInstallation>
      <h2 id="usage">Usage</h2>
      <p>
        Choose <strong>Copy standalone</strong> for one complete file. Open the
        arrow menu for <strong>Copy modular</strong> to keep local imports, or
        download the ZIP for all files.
      </p>
      {(data.parts.length > 1 || data.demoIcons) && (
        <div data-not-typeset className="source-tags">
          <span className="muted">Local imports</span>
          {data.demoIcons && (
            <Link className="source-tag" href="/docs/icons">
              icons.ts
            </Link>
          )}
          {data.parts.map((part) => (
            <Link
              className="source-tag"
              key={part}
              href={
                "/docs/components/" +
                data.framework +
                "/" +
                part +
                "#installation"
              }
            >
              {part}.{data.ext}
            </Link>
          ))}
        </div>
      )}
      <ExportActions code={data.example} path={data.path + "-demo"} />
      <Code file={data.demo} path={data.path + "-demo"} code={data.example} />
      <ComponentExamples examples={data.examples} path={data.path} />
      <h2 id="api-reference">API Reference</h2>
      <p>{data.guide ?? data.api}</p>
      {data.properties.length > 0 && (
        <dl className="component-properties">
          {data.properties.map(([key, property]) => (
            <div key={key}>
              <dt>
                <code>
                  {property.bindable
                    ? data.framework === "svelte"
                      ? "bind:" + key
                      : "[(" + key + ")]"
                    : key}
                </code>
              </dt>
              <dd>
                <code>{property.type}</code>
                <br />
                Default{" "}
                <code>
                  {Array.isArray(property.default)
                    ? property.default.length + " items"
                    : JSON.stringify(property.default)}
                </code>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </>
  )
}

export function ComponentExamples({
  examples,
  path,
  html = false,
}: {
  examples: Example[]
  path: string
  html?: boolean
}) {
  if (!examples.length) return null
  return (
    <>
      <h2 id="examples">Examples</h2>
      <p>
        {html
          ? "Copy the standalone snippet into your page, or download the ZIP for separate HTML, CSS and JavaScript files."
          : "Save examples beside the components they import. If you already have a local component, you can reuse it across examples."}
      </p>
      {examples.map(({ title, suffix, code, height }) => (
        <div key={suffix}>
          <h3 id={"example-" + suffix} className="api-section">
            {title}
          </h3>
          <StandaloneExample
            title={title}
            code={code}
            height={height}
            src={path + "--" + suffix + ".html"}
          />
        </div>
      ))}
    </>
  )
}
