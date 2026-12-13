import { extraGuides } from "@spanui/layout-guides"
import Link from "@/components/site-link"
import { readFileFromRoot } from "@/lib/read-file"
import { blockCategory, blocksPath, layoutLinks } from "@spanui/navigation"
import { MobileLayoutNavigation } from "./spanui-grouped-nav"
import { DocsBaseSwitcher } from "./docs-base-switcher"
import { BlockViewer, type BlockInfo } from "./spanui-block-viewer"
import { ExportActions, CopySource } from "./standalone-preview"

const guides = {
  ...extraGuides,
  "app-shell": {
    intro:
      "A dashboard with a collapsible sidebar, a compact header and an inset content area.",
    tryIt:
      "Choose Analytics to jump to the visitor chart, or use Quick Create to add a document. Press Ctrl+B or ⌘B inside the preview to toggle the sidebar.",
    example: `<AppShell storageKey="workspace">
  <Sidebar collapsible="icon" data-shell-nav="" aria-label="Workspace">
    <nav>
      <a href="/projects" aria-label="Projects">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M3 6h7l2 3h9v10H3z" />
        </svg>
        <span>Projects</span>
      </a>
    </nav>
  </Sidebar>
  <section data-shell-inset="">
    <header>
      <button type="button" data-shell-toggle="">Menu</button>
      <h1>Projects</h1>
    </header>
    <main>Project content</main>
  </section>
</AppShell>`,
    notes: [
      "Add data-shell-nav to the sidebar and data-shell-toggle to a button in the header. Place navigation labels in spans and give icon links accessible names.",
      "Set collapsible on Sidebar. The default icon mode leaves a 3rem rail (48px at the default font size). Choose offcanvas to hide navigation completely or none to keep it open on desktop. Compact screens use the mobile drawer in all three modes.",
      "Wrap the header and main content in data-shell-inset for the rounded dashboard panel. At 850 px or less, navigation opens in a native popover. Links close it automatically. Add data-close-nav to buttons that should dismiss it.",
      "Import Sidebar separately for styled navigation. For a flat workspace with a sticky header, place the header, main and optional footer directly inside AppShell. This version switches to icons below 1080 px by default and opens a drawer below 760 px.",
    ],
  },
  "side-panel-layout": {
    intro:
      "Give a record its own workspace with a resizable list, a main view and a detail panel with back navigation.",
    tryIt:
      "Open Projects to switch records. Choose Team and then View files to try nested details. Drag a divider or focus it and use the arrow keys. Home or a double-click restores the default width.",
    example: `<SidePanelLayout storageKey="projects">
  <aside data-list="">Project list</aside>
  <div data-main="">
    <button type="button" data-list-toggle="">Projects</button>
    <button type="button" data-open-detail="team">Team</button>
  </div>
  <aside data-panel="">
    <div>Project details</div>
    <div data-detail="team" hidden>
      <button type="button" data-back="">Back</button>
      Team members
    </div>
  </aside>
</SidePanelLayout>`,
    notes: [
      "Place the optional list, main content and panel directly inside SidePanelLayout. Group default panel content in one div. Give each detail a unique name and open it with data-open-detail.",
      "Back and Escape return to the previous view. Set wide for a wider panel. Saved widths take priority and are clamped to available space.",
      "The list opens as a popover when there is too little space for three columns. Below 800 px, the detail panel stacks under the main view.",
    ],
  },
  "block-page": {
    intro:
      "Organize a page into movable sections. Each section can appear in the main view, a side card or a list of links.",
    tryIt:
      "Type a note. Move Notes using its menu, by dragging its handle or with the arrow keys. Open Files and go back. Reload to restore the arrangement or use Reset layout.",
    example: `<BlockPage storageKey="project">
  <Block id="summary" title="Summary">Project brief</Block>
  <Block id="team" title="Team" placement="side">Members</Block>
  <Block id="files" title="Files" placement="links" lazy>Files</Block>
</BlockPage>`,
    notes: [
      "Use Block as a direct child and keep its id stable. BlockPage includes SidePanelLayout. Use the list prop in React or the list slot in Vue for an optional record list. Set nav to false to hide the section rail.",
      "Focus a handle and press Up or Down to reorder. Left and Right move between columns and links. Keep open pins a section. Side cards also support fullscreen and Escape.",
      "Dispatch a reveal-block CustomEvent on .pl-page with the section id in detail to open it. Dispatch reset-layout to reset the arrangement. Listen for layout-change to read changes.",
      "Place a single form around the entire page so moving controls remain associated with it. Fields with aria-invalid mark their sections. The example uses SpanUI useForm and runs locally.",
    ],
  },
  block: {
    intro:
      "A titled section that keeps its controls mounted as the reader moves it around a BlockPage.",
    tryIt:
      "Drag Notes below Tasks using the grip beside its title. The line shows where it will land. Drag Activity back into the main column or focus its grip and use the arrow keys.",
    example: `<BlockPage>
  <Block id="notes" title="Notes">
    <textarea aria-label="Notes"></textarea>
  </Block>
  <Block id="tasks" title="Tasks" count={1}>
    <label><Checkbox /> Review notes</label>
  </Block>
  <Block id="activity" title="Activity" placement="links" lazy>
    Recent updates
  </Block>
</BlockPage>`,
    notes: [
      "Use the up and down arrows on a grip to reorder items. Left and right move between the main column, side panel and links. Press Escape to cancel a drag.",
      "Supply a unique string id and a title. Use iconPath for a 24 × 24 SVG path and count for a badge. Choose main, side or links for placement and a numeric rank for the default order.",
      "Set movable to false to lock position or collapsible to false to keep the body visible. Use flush for tables and lists that should reach the block edges. Lazy content in links mounts on first open and stays mounted.",
      "Use the component inside BlockPage to enable its controls. The module download contains Block itself. For the complete example with its parent and dependencies, use the ZIP above.",
    ],
  },
}
export async function loadLayout({
  framework,
  topic,
}: {
  framework: string
  topic: ReturnType<typeof layoutLinks>[number]
}) {
  const path = "/standalone/" + framework + "-" + topic.slug
  const [examples, source] = await Promise.all([
    readFileFromRoot(
      "public/standalone/" + framework + "-layout-examples.json"
    ),
    readFileFromRoot("public" + path + "-modular.txt"),
  ])
  const item = (JSON.parse(examples) as Record<string, BlockInfo>)[topic.slug]
  return { framework, topic, item, source, path }
}
export function LayoutGuide({
  framework,
  topic,
  item,
  source,
  path,
}: Awaited<ReturnType<typeof loadLayout>>) {
  const info = guides[topic.slug]
  const preview =
    (item.kind === "layout-example" ? "layout-example-" : "block-") + item.name
  const related =
    blocksPath(framework, blockCategory(topic.relatedBlock)) +
    "#" +
    topic.relatedBlock
  const usage =
    framework === "vue"
      ? info.example
          .replaceAll("storageKey", "storage-key")
          .replaceAll("className=", "class=")
          .replace(/ (columns|data)=\{(\w+)\}/g, ' :$1="$2"')
      : info.example
  return (
    <article className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-5 px-4 py-8 lg:py-10">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <Link href={related}>View in Blocks ↗</Link>
        <Link
          href={"/standalone/" + framework + "-" + preview + ".html"}
          target="_blank"
        >
          Open preview ↗
        </Link>
      </div>
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">{topic.title}</h1>
        <p className="max-w-3xl text-muted-foreground">{info.intro}</p>
      </header>
      <DocsBaseSwitcher
        base={framework}
        component={topic.slug}
        section="layouts"
      />
      <MobileLayoutNavigation path={topic.href} />
      <p className="max-w-3xl text-sm leading-6">{info.tryIt}</p>
      <BlockViewer
        block={item}
        framework={framework}
        key={framework + topic.slug}
        eager
      />
      <div className="typeset min-w-0 max-w-3xl">
        <h2>Install {topic.name}</h2>
        <p>
          Save the component as{" "}
          <code>{topic.slug + (framework === "vue" ? ".vue" : ".tsx")}</code>.
          Use the modular ZIP to share components across pages and keep all
          their style variants. The standalone example above bundles the styles
          used in the example.
        </p>
        <div data-slot="layout-module">
          <ExportActions path={path} code={source} />
        </div>
        <h2>Usage</h2>
        <pre>
          <code>{usage}</code>
        </pre>
        <div data-not-typeset>
          <CopySource source={usage} label="Copy usage" />
        </div>
        {info.notes.map((note) => (
          <p key={note}>{note}</p>
        ))}
        {!(topic.slug in extraGuides) && (
          <>
            <h2>Remember a layout</h2>
            <p>
              Pass an optional <code>storageKey</code> to the shell, panel
              layout or block page. Use a separate key per user and page. The
              layout stores preferences locally. Form values need their own save
              handler.
            </p>
          </>
        )}
        <h2>Use with MCP</h2>
        <p>
          Request the module with <code>get_layout</code>. Use the{" "}
          <code>example</code> format to get the preview shown above.
        </p>
        <pre>
          <code>
            {JSON.stringify(
              { framework, name: topic.slug, format: "standalone" },
              null,
              2
            )}
          </code>
        </pre>
        <p>
          For the related block, call <code>get_page</code> with the name{" "}
          <code>{topic.relatedBlock}</code>.
        </p>
      </div>
    </article>
  )
}
