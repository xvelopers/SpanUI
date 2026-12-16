import { useFramework } from "./framework-provider"
import { frameworks, isAdapter } from "@spanui/frameworks"
import { CliCommand, initCommand, AddCommands } from "./cli-command"
import Link from "@/components/site-link"

import { CopyButton } from "./copy-button"
import { IconBrowser } from "./spanui-icons"
import { StarterPrompt, sampleForm, cssCdnUrl } from "./quick-start"

export function Sample({ code }: { code: string }) {
  return (
    <div data-not-typeset className="guide-snippet">
      <CopyButton value={code} aria-label="Copy snippet" />
      <pre className="snippet-body">
        <code>{code}</code>
      </pre>
    </div>
  )
}

function InstallationGuide() {
  const { framework } = useFramework()
  const { label, version, extension } = frameworks[framework]
  const html = framework === "html"
  const file = html ? "ui/button.html" : "src/components/ui/button." + extension

  return (
    <>
      <p id="cli">
        Add a button to your {label} project. Run these commands in the project
        folder with Node.js 22.12 or later.
      </p>
      <h2>1. Save your settings (optional)</h2>
      <CliCommand command={initCommand} />
      <p>
        SpanUI detects your framework automatically. Run this once to save your
        defaults in <code>spanui.json</code>. If detection fails, add{" "}
        <code>-f {framework}</code>.
      </p>

      <h2>2. Add a button</h2>
      <AddCommands name="button" framework={framework} />
      <p>
        This creates <code>{file}</code> with the styles included.
      </p>

      <h2>3. Use it in {label}</h2>
      {html ? (
        <p>
          Copy the contents of <code>{file}</code> into the{" "}
          <code>&lt;body&gt;</code> of your page. Keep any script directly after
          the markup.
        </p>
      ) : (
        <>
          <p>
            Import the button in{" "}
            <code>
              {framework === "angular"
                ? "src/app/app.ts"
                : "src/App." + extension}
            </code>{" "}
            ({label} {version}).
          </p>
          <Sample
            code={
              framework === "svelte"
                ? '<script lang="ts">\n  import Button from "./components/ui/button.svelte"\n</script>\n\n<Button variant="outline">Save</Button>'
                : framework === "angular"
                  ? 'import { Component } from "@angular/core"\nimport { Button } from "../components/ui/button"\n\n@Component({\n  selector: "app-root",\n  standalone: true,\n  imports: [Button],\n  template: `<span-button variant="outline">Save</span-button>`,\n})\nexport class App {}'
                  : framework === "react"
                    ? 'import { Button } from "./components/ui/button"\n\nexport default function App() {\n  return <Button>Save</Button>\n}'
                    : '<script setup lang="ts">\nimport Button from "./components/ui/button.vue"\n</script>\n\n<template>\n  <Button>Save</Button>\n</template>'
            }
          />
        </>
      )}
      <p>
        <Link href={"/docs/components/" + framework + "/button"}>
          See Button examples
        </Link>
        {" · "}
        <Link href={"/standalone/" + framework}>Browse {label} components</Link>
      </p>
      <p>
        Styling an existing HTML page?{" "}
        <Link href="/docs/css">Use the CSS-only stylesheet</Link>.
      </p>
      <details className="setup-option">
        <summary>Install without the CLI</summary>
        <p>
          Open{" "}
          <Link href={"/docs/components/" + framework + "/button"}>Button</Link>{" "}
          and choose <strong>Copy component</strong>.{" "}
          {html ? (
            <>
              Paste it into your page body. Choose <strong>Download ZIP</strong>{" "}
              for separate HTML, CSS and JavaScript files.
            </>
          ) : (
            <>
              Save it as <code>{file}</code>, then follow step 3. Use{" "}
              <strong>Copy standalone</strong> for a complete example or{" "}
              <strong>Download ZIP</strong> for separate files with local
              imports.
            </>
          )}
        </p>
      </details>
      <details className="setup-option">
        <summary>More CLI commands</summary>
        <p>List available components.</p>
        <CliCommand command="npx spanui@latest list" />
        <p>Find a component and inspect its usage.</p>
        <CliCommand
          command={'npx spanui@latest search "searchable dropdown"'}
        />
        <CliCommand command="npx spanui@latest view combobox" />
        <p>Preview files before adding them.</p>
        <CliCommand command="npx spanui@latest add color-picker --dry-run" />
        <p>Compare a local component with the latest version using Git.</p>
        <CliCommand command="npx spanui@latest diff button" />
        <Link href="/docs/mcp">Connect an AI assistant</Link>
      </details>
      <details className="setup-option">
        <summary>Browser support</summary>
        <p>
          Use a browser with native dialog and popover support and CSS{" "}
          <code>light-dark()</code>. We tested dialogs, nested menus, Select,
          form validation and gallery colors in Chrome 158, Firefox 162 and
          Playwright WebKit 27.2 on Windows. The touch checks use mobile
          emulation. Safari, iOS Safari and Android Chrome still need device
          testing.
        </p>
      </details>
    </>
  )
}

export function Guide({ name }: { name: string }) {
  const { framework } = useFramework()
  if (name === "installation") return <InstallationGuide />
  if (name === "css")
    return (
      <>
        <p>
          Style native forms, buttons, tables, headings and cards with one
          stylesheet. No build step or JavaScript is required.
        </p>
        <h2 id="cdn">1. Add the CDN link</h2>
        <p>
          Paste this tag inside <code>&lt;head&gt;</code> to load SpanUI from{" "}
          <a href={cssCdnUrl}>jsDelivr</a>.
        </p>
        <Sample code={`<link rel="stylesheet"\n  href="${cssCdnUrl}">`} />
        <p>
          This URL follows the main branch. For a fixed version,{" "}
          <a href="/spanui.min.css" download>
            download the CSS
          </a>{" "}
          and serve it from your project.
        </p>
        <h2>2. Wrap your HTML</h2>
        <p>
          Put <code>span-ui</code> on a section or on the body. The styles apply
          to native elements inside that wrapper.
        </p>
        <Sample code={sampleForm} />
        <link rel="stylesheet" href="/spanui.min.css" />
        <section
          data-not-typeset
          aria-label="CSS-only invitation form"
          className="css-form-preview"
          onSubmit={(event) => event.preventDefault()}
          dangerouslySetInnerHTML={{ __html: sampleForm }}
        />
        <h2>3. Customize the theme</h2>
        <p>
          SpanUI follows the system theme by default. If your site sets{" "}
          <code>color-scheme</code> on a parent element, use{" "}
          <code>color-scheme: inherit</code> on the wrapper to follow your
          site’s theme. You can also override the variables outside the{" "}
          <code>spanui</code> cascade layer.
        </p>
        <Sample
          code={
            ".span-ui {\n  --primary: #4338ca;\n  --primary-foreground: white;\n  --radius: 8px;\n}"
          }
        />
        <p>
          For sorting and pagination, copy the{" "}
          <Link href="/docs/components/html/data-table">HTML Data Table</Link>{" "}
          with its script. See{" "}
          <Link href="/compare/modest-ui">SpanUI vs Modest UI</Link> for more on
          the differences.
        </p>
      </>
    )
  if (name === "icons")
    return (
      <>
        <p>
          SpanUI uses Lucide for controls and Tabler for dashboard navigation
          and metrics. Both sets inherit the current text color. Search by name,
          then copy an SVG for Svelte, Angular or plain HTML or an import for
          React or Vue.
        </p>
        <IconBrowser />
        <h2>Use icons in your project</h2>
        <p>
          <strong>Copy standalone</strong> embeds the icons used by that
          component. <strong>Copy modular</strong> uses named imports from{" "}
          <code>./icons</code>. Download the ZIP for the matching{" "}
          <code>icons.ts</code> file. You do not need an icon package.
        </p>
        <p>
          Combining several components in one folder? Save the full catalog as{" "}
          <code>icons.ts</code> once so a smaller ZIP cannot overwrite icons
          that other components use.
        </p>
        <p>
          <a download="icons.ts" href="/standalone/react-icons.ts">
            Download React icons
          </a>{" "}
          ·{" "}
          <a download="icons.ts" href="/standalone/vue-icons.ts">
            Download Vue icons
          </a>
        </p>
        <h2>React</h2>
        <Sample
          code={
            'import { PanelLeftIcon } from "./icons"\n\nexport function Toggle({ onClick }: { onClick: () => void }) {\n  return (\n    <button type="button" aria-label="Toggle sidebar" onClick={onClick}>\n      <PanelLeftIcon size={16} />\n    </button>\n  )\n}'
          }
        />
        <h2>Vue</h2>
        <Sample
          code={
            '<script setup lang="ts">\nimport { PanelLeftIcon } from "./icons"\nconst emit = defineEmits(["toggle"])\n</script>\n\n<template>\n  <button type="button" aria-label="Toggle sidebar" @click="emit(\'toggle\')">\n    <PanelLeftIcon :size="16" />\n  </button>\n</template>'
          }
        />
        <p>
          Icons are decorative by default. Give icon-only buttons an accessible
          name. Use <code>size</code> to adjust both dimensions and{" "}
          <code>color</code> to override the inherited color.
        </p>
        <h2>Licenses</h2>
        <p>
          Keep the included copyright notices when redistributing{" "}
          <a href="https://lucide.dev/license">Lucide</a> and{" "}
          <a href="https://github.com/tabler/tabler-icons/blob/main/LICENSE">
            Tabler
          </a>{" "}
          icons.
        </p>
      </>
    )
  if (name === "theming")
    return (
      <>
        <p>
          Open <Link href="/create">SpanUI Create</Link> and select the style
          preview to browse thumbnails. On mobile, open Customize first. Try
          Terminal for a monospace dashboard, Sketch for hand-drawn controls,
          Brutalist for bold outlines or Editorial for serif type. Search for
          “game” to compare Adventure, Fantasy, Racing, Pixel, Woodland,
          Hologram and Gummy. Try Origami, Ticket, Risograph, Bauhaus or Comic
          for paper and print styles. Choose Studio, Aqua or Leather for tactile
          controls. Switch from Overview to an individual component to try it in
          your framework.
        </p>
        <p>
          Adjust the colors, font, corner radius and appearance. Choose Get Code
          to download the components and import <code>theme.css</code> once. If
          you copy only the CSS, load the selected font separately or choose
          System. Share preset copies a link with your settings.
        </p>
        <p>
          Choose a color in the <Link href="/standalone/react">React</Link>,{" "}
          <Link href="/standalone/vue">Vue</Link>,{" "}
          <Link href="/standalone/svelte">Svelte</Link>,{" "}
          <Link href="/standalone/angular">Angular</Link> or{" "}
          <Link href="/standalone/html">HTML</Link> gallery. The preview updates
          immediately. Copy the component to include that palette in its style
          block.
        </p>
        <h2>Use your own colors</h2>
        <p>
          Choose Neutral to copy the original file unchanged. Parts such as Card
          Title, Dropdown Menu items and Input OTP slots inherit colors from
          their parent. Apply the palette to the parent for a consistent group.
          Put these custom properties on a parent element to style a group of
          components.
        </p>
        <Sample
          code={
            ".workspace {\n  color-scheme: light dark;\n  --primary: light-dark(#2563eb, #93c5fd);\n  --primary-foreground: light-dark(white, #0a0a0a);\n  --ring: var(--primary);\n  --radius: 0.625rem;\n}"
          }
        />
        <h2>Dark mode</h2>
        <p>
          Use <code>color-scheme: light dark</code> to follow the device
          preference or <code>color-scheme: dark</code> to set a dark theme. The
          theme button in the header changes this documentation site.
        </p>
        <h2>Customize one component</h2>
        <p>
          Open the copied file and adjust the CSS for its <code>.ui-</code>{" "}
          class. You can change spacing, borders or focus styles without adding
          a global stylesheet.
        </p>
      </>
    )
  if (name === "mcp")
    return (
      <>
        <p>
          The SpanUI Model Context Protocol (MCP) server lets your coding
          assistant search components and read source files, examples and pages.
          Both connection options are read-only. Choose one per editor.
        </p>
        <h2 id="starter">Try a starter prompt</h2>
        <p>
          After setup, paste this request into your assistant. Use the framework
          selector to change the example.
        </p>
        <StarterPrompt />
        <h2>Connect with a URL</h2>
        <p>
          Add a remote MCP server in your editor. Choose Streamable HTTP and
          paste this URL. No API key is required.
        </p>
        <Sample code="https://spanui.com/mcp" />
        <p>
          The hosted server receives your tool requests. Use the local option to
          keep searches on your computer.
        </p>
        <h2>Run locally with the CLI</h2>
        <CliCommand command="npx spanui@latest mcp" />
        <p>
          Use Node.js 22.12 or later. The server waits for messages over stdio.
          To let your client start it automatically, use this configuration.
        </p>
        <Sample
          code={JSON.stringify(
            {
              mcpServers: {
                spanui: {
                  command: "npx",
                  args: ["-y", "spanui@latest", "mcp"],
                },
              },
            },
            null,
            2
          )}
        />
        <h2>Try it with {frameworks[framework].label}</h2>
        <p>Ask your assistant to find a component and show how to use it.</p>
        <Sample
          code={`Find a searchable dropdown for ${frameworks[framework].label} in SpanUI.\nShow me how to use it in my project.`}
        />
        <details className="setup-option">
          <summary>Search and read source</summary>
          <p>
            Use <code>search_components</code> to find the component ID.
          </p>
          <Sample
            code={JSON.stringify(
              {
                query: "searchable dropdown",
                framework,
                kind: "component",
                limit: 3,
              },
              null,
              2
            )}
          />
          <p>
            Call <code>describe_component</code> for usage and{" "}
            <code>list_examples</code> for variants. Then call{" "}
            <code>get_component</code> with the same ID and framework.
          </p>
          <Sample
            code={JSON.stringify({ name: "combobox", framework }, null, 2)}
          />
          <p>
            For a specific example, pass the variant name returned by{" "}
            <code>list_examples</code>.
          </p>
          <Sample
            code={JSON.stringify(
              !isAdapter(framework)
                ? { framework, name: "color-picker", variant: "circle" }
                : { framework, name: "select", variant: "groups" },
              null,
              2
            )}
          />
          <p>
            Use <code>format</code> to choose the output.{" "}
            <code>standalone</code> returns one file,
            <code> manifest</code> lists dependencies, <code>modular</code>{" "}
            returns the entry file and <code>files</code> returns all sources.
          </p>
          {isAdapter(framework) && (
            <p>
              Examples use small image placeholders. Set{" "}
              <code>includeAssets</code> to true to include original images.
            </p>
          )}
        </details>
        <details className="setup-option">
          <summary>
            {!isAdapter(framework)
              ? "Form validation"
              : "Forms, layouts and blocks"}
          </summary>
          <p>
            Call <code>get_form_module</code> to fetch a form helper.
          </p>
          <Sample
            code={JSON.stringify(
              !isAdapter(framework)
                ? { framework: "javascript", name: "form-validation" }
                : { framework, name: "use-form" },
              null,
              2
            )}
          />
          {isAdapter(framework) && (
            <>
              <p>
                Use <code>get_layout</code> for layout files or{" "}
                <code>get_page</code> for a block or complete page.
              </p>
              <Sample
                code={JSON.stringify(
                  { framework, name: "dashboard-01", mode: "manifest" },
                  null,
                  2
                )}
              />
              <p>
                Choose <code>standalone</code> for one complete file or{" "}
                <code>full</code> for all local imports. For validation
                examples, see the{" "}
                <Link href={"/docs/forms/" + framework + "/validation"}>
                  validation guide
                </Link>
                .
              </p>
              <p>
                Use <code>get_icons</code> with comma-separated names to
                generate a shared <code>icons.ts</code> file.
              </p>
            </>
          )}
        </details>
        <details className="setup-option">
          <summary>Agent guides</summary>
          <p>
            Agents can browse the <a href="/llms.txt">library index</a> or the{" "}
            <a href="/llms-full.txt">full API guide</a>. Each component has a
            JSON file. See the{" "}
            <a href={"/standalone/" + framework + "-card-api.json"}>
              {frameworks[framework].label} Card metadata
            </a>
            .
          </p>
          <p>
            For Codex, copy the repository folder <code>skills/spanui</code>{" "}
            into your project under <code>.agents/skills/</code> or download{" "}
            <a href="/standalone/SKILL.md" download>
              SKILL.md
            </a>{" "}
            into <code>.agents/skills/spanui/</code>. Invoke it with{" "}
            <code>$spanui</code>.
          </p>
          <p>
            Call <code>get_guide</code> with <code>name</code> set to{" "}
            <code>index</code>, <code>skill</code> or <code>full</code> to read
            these guides offline. For a single component, use{" "}
            <code>describe_component</code> to keep the response small. For a
            custom theme, open <Link href="/create">SpanUI Create</Link> and
            choose <strong>Get Code</strong>.
          </p>
        </details>
        <details className="setup-option">
          <summary>Run from a source checkout</summary>
          <p>
            From the SpanUI repository root, build the examples and API index
            with Node.js 24 and npm. Repeat the build after changing components,
            examples or catalog descriptions.
          </p>
          <Sample code={"npm ci\nnpm run generate"} />
          <p>
            Replace the sample path with the absolute path to the script on your
            computer. Use forward slashes in Windows paths.
          </p>
          <Sample
            code={JSON.stringify(
              {
                mcpServers: {
                  spanui: {
                    command: "node",
                    args: ["/absolute/path/to/SpanUI/tools/mcp.mjs"],
                  },
                },
              },
              null,
              2
            )}
          />
        </details>
      </>
    )
  return (
    <>
      <p>
        SpanUI is a collection of React, Vue, Svelte, Angular and HTML
        components you can copy into your project. Each file contains its
        markup, styles and behavior. You can edit it just like any other source
        file in your app.
      </p>
      <p id="credits">
        Thanks to the <a href="https://ui.shadcn.com/">shadcn/ui</a>{" "}
        contributors. We adapted their component designs, homepage layout,
        example cards and documentation typography under the{" "}
        <a href="/license.txt">MIT license</a>.
      </p>
      <h2>Quick start</h2>
      <p>
        Run these commands in your {frameworks[framework].label} project with
        Node.js 22.12 or later.
      </p>
      <CliCommand command={initCommand} />
      <AddCommands name="button" framework={framework} />
      <p>
        <Link href="/docs/installation">
          Use the button in {frameworks[framework].label}
        </Link>{" "}
        or <Link href={"/standalone/" + framework}>browse components</Link>. You
        can also choose <strong>Copy component</strong> on any component page.
      </p>
      <h2>Explore the library</h2>
      <p>
        {!isAdapter(framework) ? (
          <>
            Try the{" "}
            <Link href={"/docs/components/" + framework + "/color-picker"}>
              color picker
            </Link>
            ,{" "}
          </>
        ) : (
          <>
            Build a <Link href={"/docs/forms/" + framework}>form</Link> or
            explore{" "}
            <Link href={framework === "react" ? "/blocks" : "/blocks/vue"}>
              blocks
            </Link>
            ,{" "}
          </>
        )}
        customize your <Link href="/docs/theming">theme</Link> or connect an
        assistant through <Link href="/docs/mcp">MCP</Link>.
      </p>
    </>
  )
}
