import Link from "@/components/site-link"

import { CopyButton } from "./copy-button"
import { IconBrowser } from "./spanui-icons"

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

export function Guide({ name }: { name: string }) {
  if (name === "installation")
    return (
      <>
        <p>
          Use plain HTML or start with a TypeScript project using React 19 or
          Vue 3.5 and later. Each component is a local file with embedded CSS.
          It inherits the font from your page.
        </p>
        <h2>React</h2>
        <p>
          Open{" "}
          <Link href="/docs/components/react/button">Button for React</Link> and
          choose <strong>Copy component</strong>. Save it as{" "}
          <code>button.tsx</code>. In a separate file in the same folder, import
          the named export.
        </p>
        <Sample
          code={
            'import { Button } from "./button"\n\nexport default function App() {\n  return <Button variant="outline">Save</Button>\n}'
          }
        />
        <h2>Vue</h2>
        <p>
          Copy <Link href="/docs/components/vue/button">Button for Vue</Link>{" "}
          into <code>button.vue</code>. Import it from a sibling{" "}
          <code>App.vue</code> file.
        </p>
        <Sample
          code={
            '<script setup lang="ts">\nimport Button from "./button.vue"\n</script>\n\n<template>\n  <Button variant="outline">Save</Button>\n</template>'
          }
        />
        <h2 id="html">HTML</h2>
        <p>
          Open <Link href="/docs/components/html/button">Button for HTML</Link>,
          choose <strong>Copy component</strong> and paste it into your page.
          The CSS is included. Interactive components like{" "}
          <Link href="/docs/components/html/tabs">Tabs</Link> also include plain
          JavaScript. Keep the script immediately after the component.
        </p>
        <p>
          For separate files, choose <strong>Download ZIP</strong>, extract it
          and open the HTML file directly in your browser. You don't need npm or
          a build step.
        </p>
        <h2>Browser support</h2>
        <p>
          Use a browser with native dialog and popover support and CSS
          <code> light-dark()</code>. We tested dialogs, nested menus, Select,
          form validation and gallery colors in Chrome 158, Firefox 162 and
          Playwright WebKit 27.2 on Windows. The touch checks use mobile
          emulation. Safari, iOS Safari and Android Chrome still need device
          testing.
        </p>
        <h2>React and Vue example formats</h2>
        <p>
          <strong>Copy standalone</strong> gives you the complete example in one
          file, including styles and behavior. Save it as{" "}
          <code>Example.tsx</code> or <code>Example.vue</code>. Vue examples in
          this format include precompiled render functions.
        </p>
        <p>
          Open the arrow next to <strong>Copy standalone</strong> and choose{" "}
          <strong>Copy modular</strong> to keep local imports so components can
          share one implementation. For example,{" "}
          <Link href="/docs/components/react/data-table#usage">Data Table</Link>{" "}
          uses the same Checkbox as Field and Label. Choose{" "}
          <strong>Download ZIP</strong> for the example and all its imports.
          Keep your existing versions of any components you have already
          customized.
        </p>
        <h2>Try a complete page</h2>
        <p>
          Choose a block for <Link href="/blocks">React</Link> or{" "}
          <Link href="/blocks/vue">Vue</Link>. Choose{" "}
          <strong>Copy standalone</strong> for a complete block or page in one
          file. Use <strong>Copy modular</strong> for the entry file if you
          already have the components listed under Code.{" "}
          <strong>Download ZIP</strong> includes every local import.
        </p>
      </>
    )
  if (name === "icons")
    return (
      <>
        <p>
          SpanUI uses Lucide for controls and Tabler for dashboard navigation
          and metrics. Both sets inherit the current text color. Search by name,
          then copy an SVG for plain HTML or an import for React or Vue.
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
          Open <Link href="/create">SpanUI Create</Link> to preview a theme
          across components. Choose colors, typography and corner radius, then
          copy the CSS or download the themed files for your framework.
        </p>
        <p>
          Choose a color in the <Link href="/standalone/react">React</Link>,{" "}
          <Link href="/standalone/vue">Vue</Link> or{" "}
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
          The local Model Context Protocol server lets a coding assistant read
          SpanUI components, examples and pages. It runs over standard input and
          output and does not edit your project.
        </p>
        <h2>Agent guides</h2>
        <p>
          Agents can browse the <a href="/llms.txt">library index</a> or the{" "}
          <a href="/llms-full.txt">full API guide</a>. Each component has a JSON
          file. React and Vue describe props, events, examples and related
          parts. HTML lists the files, script requirements and available styles.
          See the{" "}
          <a href="/standalone/react-card-api.json">React Card metadata</a>.
        </p>
        <p>
          For Codex, copy the repository folder <code>skills/spanui</code> into
          your project under <code>.agents/skills/</code> or download{" "}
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
        <h2>Prepare the files</h2>
        <p>
          From the SpanUI repository root, build the examples and API index with
          Node.js 24 and npm. Repeat the build after changing components,
          examples or catalog descriptions.
        </p>
        <Sample code={"npm ci\nnpm run generate"} />
        <h2>Connect a client</h2>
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
        <h2>Find a component</h2>
        <p>
          Ask your assistant to find a searchable dropdown for Vue and check how
          to handle a selection. It can start with{" "}
          <code>search_components</code> and send this query.
        </p>
        <Sample
          code={JSON.stringify(
            {
              query: "searchable dropdown",
              framework: "vue",
              kind: "component",
              limit: 3,
            },
            null,
            2
          )}
        />
        <p>
          The first match is Combobox. Call <code>describe_component</code> with
          its name and framework to inspect the import, props, events, usage
          notes and example names before fetching source.
        </p>
        <Sample
          code={JSON.stringify({ name: "combobox", framework: "vue" }, null, 2)}
        />
        <p>
          Combobox dispatches an <code>item-select</code> event. For a styled
          dropdown with <code>v-model</code>, look up{" "}
          <Link href="/docs/components/vue/select">Select</Link>.
        </p>
        <h2>Read the source</h2>
        <p>
          For a plain HTML snippet, call <code>get_component</code> with the
          following arguments. Add <code>format</code> set to <code>files</code>{" "}
          for separate HTML, CSS and optional JavaScript files. Pass the same
          framework to search, list examples and fetch source so the variant
          names match. HTML search excludes blocks and pages.
        </p>
        <Sample
          code={JSON.stringify(
            { name: "color-picker", framework: "html", variant: "circle" },
            null,
            2
          )}
        />
        <ul>
          <li>
            <code>list_components</code> returns component names.
          </li>
          <li>
            <code>get_icons</code> lists{" "}
            <Link href="/docs/icons">local icons</Link>. Pass <code>query</code>{" "}
            to filter the list, or supply <code>framework</code> and
            comma-separated <code>names</code> such as{" "}
            <code>PanelLeftIcon,XIcon</code> to generate one shared{" "}
            <code>icons.ts</code> file.
          </li>
          <li>
            <code>list_examples</code> returns example titles and variant names
            for the selected framework. Omit <code>variant</code> to get the
            default component.
          </li>
          <li>
            <code>get_component</code> reads the component file. Add{" "}
            <code>example</code> set to true for usage or a <code>variant</code>{" "}
            for a particular example.
          </li>
        </ul>
        <p>
          For example, pass these arguments to <code>get_component</code> for a
          grouped Select.
        </p>
        <Sample
          code={JSON.stringify(
            { framework: "vue", name: "select", variant: "groups" },
            null,
            2
          )}
        />
        <p>
          Components default to a standalone file. Examples default to modular
          source. Set <code>format</code> to <code>manifest</code> to list the
          files, <code>files</code> to get all sources together,{" "}
          <code>modular</code> for just the entry with imports, or{" "}
          <code>standalone</code> for a single file with everything included.
        </p>
        <Sample
          code={JSON.stringify(
            {
              framework: "react",
              name: "data-table",
              example: true,
              format: "files",
            },
            null,
            2
          )}
        />
        <p>
          Examples use small SVG placeholders for photos to save context. Set{" "}
          <code>includeAssets</code> to <code>true</code> for the original
          embedded photos. Component source always includes its styles.
        </p>
        <h2>Get a form with validation</h2>
        <p>
          Search for <code>password confirmation validation</code> with kind{" "}
          <code>block</code>. Use <code>get_page</code> with name{" "}
          <code>form-registration</code> and mode <code>standalone</code> to get
          a complete working form. See the{" "}
          <Link href="/docs/forms/react/validation">validation guide</Link> for
          rules and timing.
        </p>
        <p>
          Use <code>get_form_module</code> to fetch one helper. Start with{" "}
          <code>form-validation</code> for the shared engine. Add{" "}
          <code>use-form</code> for React or Vue. For browser modules, set the
          framework to <code>javascript</code>.
        </p>
        <Sample
          code={JSON.stringify({ framework: "vue", name: "use-form" }, null, 2)}
        />
        <h2>Get a reusable layout</h2>
        <p>
          Request <code>get_layout</code> with <code>app-shell</code>,{" "}
          <code>side-panel-layout</code>, <code>block-page</code> or{" "}
          <code>block</code>. Choose <code>standalone</code> for a single
          module, <code>modular</code> for the entry or <code>files</code> for
          its dependencies too.
        </p>
        <Sample
          code={JSON.stringify(
            { framework: "vue", name: "block-page", format: "files" },
            null,
            2
          )}
        />
        <p>
          For a working example, request <code>get_page</code> with{" "}
          <code>layout-03</code> or{" "}
          <Link href="/blocks/layouts">browse the layouts</Link>.
        </p>
        <h2>Inspect pages and blocks</h2>
        <p>
          Set <code>kind</code> to <code>page</code> or <code>block</code> in{" "}
          <code>search_components</code> to narrow the results. Pass a result
          name to <code>get_page</code> to check which files a{" "}
          <Link href="/blocks">block</Link> needs.
        </p>
        <Sample
          code={JSON.stringify(
            { name: "dashboard-01", framework: "react", mode: "manifest" },
            null,
            2
          )}
        />
        <p>
          Use <code>standalone</code> mode for a complete block or page in one
          file. Use <code>entry</code> for the modular entry file if you already
          have the components. Use <code>full</code> or omit <code>mode</code>{" "}
          to get all modular files together.
        </p>
      </>
    )
  return (
    <>
      <p>
        SpanUI is a collection of React, Vue and HTML components you can copy
        into your project. Each file contains its markup, styles and behavior.
        You can edit it just like any other source file in your app.
      </p>
      <p id="credits">
        Thanks to the <a href="https://ui.shadcn.com/">shadcn/ui</a>{" "}
        contributors. We adapted their component designs, homepage layout,
        example cards and documentation typography under the{" "}
        <a href="/license.txt">MIT license</a>.
      </p>
      <h2>Choose your framework</h2>
      <p>
        Browse <Link href="/standalone/react">React components</Link>,{" "}
        <Link href="/standalone/vue">Vue components</Link> or{" "}
        <Link href="/standalone/html">HTML components</Link>. Every component
        page lets you switch frameworks, try examples and inspect the source.
      </p>
      <h2>Copy your first component</h2>
      <ol>
        <li>
          Choose <strong>Copy component</strong> to get the complete component
          file.
        </li>
        <li>Save it with the filename shown below the preview.</li>
        <li>
          For HTML, choose <strong>Download ZIP</strong> for separate files. In
          React and Vue, use <strong>Copy modular</strong> under Usage to reuse
          local components. Choose <strong>Download ZIP</strong> if you need the
          other imports too.
        </li>
      </ol>
      <p>
        The <Link href="/docs/installation">installation guide</Link> walks
        through a button in React, Vue and HTML. Use a modern browser for
        features such as native dialogs, popovers and CSS color functions.
      </p>
      <h2>Build a form</h2>
      <p>
        Try <Link href="/docs/forms/react">React forms</Link> or{" "}
        <Link href="/docs/forms/vue">Vue forms</Link> with native validation,
        dynamic fields and server feedback.
      </p>
      <h2>Explore the library</h2>
      <p>
        Try a{" "}
        <Link href="/docs/components/react/select#example-groups">
          grouped Select
        </Link>
        , download a{" "}
        <Link href="/blocks/vue/dashboards#dashboard">dashboard</Link>, choose{" "}
        <Link href="/docs/theming">theme colors</Link> or connect a coding
        assistant through <Link href="/docs/mcp">MCP</Link>.
      </p>
    </>
  )
}
