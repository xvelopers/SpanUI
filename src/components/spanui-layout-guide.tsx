import { frameworks, type Framework } from "@spanui/frameworks"
import { projectFile } from "@spanui/layouts"
import { extraGuides } from "@spanui/layout-guides"
import Link from "@/components/site-link"
import { readFileFromRoot } from "@/lib/read-file"
import { blockCategory, blocksPath, layoutLinks } from "@spanui/navigation"
import { MobileLayoutNavigation } from "./spanui-grouped-nav"
import { DocsBaseSwitcher } from "./docs-base-switcher"
import { ComponentInstallation } from "./component-installation"
import { BlockViewer, type BlockInfo } from "./spanui-block-viewer"
import { ExportActions, CopySource } from "./standalone-preview"

const guides = {
  ...extraGuides,
  "app-shell": {
    intro:
      "A dashboard with a collapsible sidebar, a compact header and an inset content area.",
    tryIt:
      "Choose Analytics to jump to the visitor chart, or use Quick Create to add a document. Press Ctrl+B or ⌘B inside the preview to toggle the sidebar.",
    example: `<SidebarProvider storageKey="workspace">
  <AppShell>
    <Sidebar collapsible="icon" data-shell-nav="" aria-label="Workspace">
      <SidebarHeader><span>Workspace</span><SidebarClose /></SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          <a href="/projects" aria-label="Projects">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
              <path d="M3 6h7l2 3h9v10H3z" />
            </svg>
            <span>Projects</span>
          </a>
        </SidebarMenu>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
    <DashboardLayout>
      <SidebarInset>
        <PageHeader><SidebarTrigger /><h1>Projects</h1></PageHeader>
        <PageContent>Project content</PageContent>
      </SidebarInset>
    </DashboardLayout>
  </AppShell>
</SidebarProvider>`,
    notes: [
      "Wrap AppShell with SidebarProvider and put storageKey on the provider. Add data-shell-nav to Sidebar. SidebarTrigger and SidebarClose control the same panel.",
      "AppShell uses the provider widths. Dashboard-01 and Bloom Studio set desktop and mobile widths to 280px. The project workspace uses 15rem on desktop.",
      "Set collapsible on Sidebar. The default icon mode leaves a 3rem rail (48px at the default font size). Choose offcanvas to hide navigation completely or none to keep it open on desktop. Compact screens use the mobile drawer in all three modes.",
      "Use DashboardLayout for the rounded panel. At 850 px or less, navigation opens in a native popover. Links and SidebarMenuButton close it automatically. Add data-close-nav to buttons that should dismiss it.",
      "Import Sidebar separately for styled navigation. For a flat workspace with a sticky header, place the header, main and optional footer directly inside AppShell. This version switches to icons below 1080 px by default and opens a drawer below 760 px.",
    ],
  },
  "split-layout": {
    intro:
      "Start with a main view. Add filters on the left, a summary on the right, or both. The center fills the remaining space.",
    tryIt:
      "Toggle Filters and Summary to try all four arrangements. Select In review only to filter the projects. Drag a divider or focus it and use the arrow keys. Home or a double-click resets its width.",
    example: `<SplitLayout storageKey="projects">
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
</SplitLayout>`,
    notes: [
      "Use data-list, data-main and data-panel as direct children for a record browser. Wrap the initial details in one div. Give each detail a unique name and open it with data-open-detail.",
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
      "Use Block as a direct child and keep its id stable. BlockPage includes SplitLayout. Use the list prop in React or the list slot in Vue for an optional record list. Set nav to false to hide the section rail.",
      "Focus a handle and press Up or Down to reorder. Left and Right move between columns and links. Keep open pins a section. Side cards also support fullscreen and Escape.",
      "Use the left slot in Vue or left prop in React for a persistent left pane. The right pane appears when blocks are assigned to the side or links.",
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
      "Use defaultCollapsed to start a section closed. A saved layout takes precedence until the user resets it. Add header controls with actions and extra options with menu. Use named slots in Vue and React nodes in React.",
      "Set movable to false to lock position or collapsible to false to keep the body visible. Use flush for tables and lists that should reach the block edges. Lazy content in links mounts on first open and stays mounted.",
      "Use the component inside BlockPage to enable its controls. The module download contains Block itself. For the complete example with its parent and dependencies, use the ZIP above.",
    ],
  },
}
const splitExamples = [
  {
    title: "Filters on the left",
    vue: `<SplitLayout>
  <template #left><ProjectFilters /></template>
  <ProjectResults />
</SplitLayout>`,
    react: `<SplitLayout left={<ProjectFilters />}>
  <ProjectResults />
</SplitLayout>`,
  },
  {
    title: "Summary on the right",
    vue: `<SplitLayout>
  <ProjectResults />
  <template #right><ProjectSummary /></template>
</SplitLayout>`,
    react: `<SplitLayout right={<ProjectSummary />}>
  <ProjectResults />
</SplitLayout>`,
  },
  {
    title: "Three resizable columns",
    vue: `<SplitLayout resizable :left-width="240" :right-width="300">
  <template #left v-if="showFilters"><ProjectFilters /></template>
  <ProjectResults />
  <template #right v-if="showSummary"><ProjectSummary /></template>
</SplitLayout>`,
    react: `<SplitLayout
  resizable
  leftWidth={240}
  rightWidth={300}
  left={showFilters && <ProjectFilters />}
  right={showSummary && <ProjectSummary />}
>
  <ProjectResults />
</SplitLayout>`,
  },
]

function SplitExamples({
  framework,
  related,
}: {
  framework: Framework
  related: string
}) {
  const vue = framework === "vue"
  return (
    <>
      <p>
        {vue
          ? "Put the main view in the default slot and use the left and right slots for side panels."
          : "Pass the main view as children and use the left and right props for side panels."}{" "}
        An empty side takes up no space. Omit both sides for a single column.
        Substitute your own components for the project views below.
      </p>
      {splitExamples.map(({ title, ...examples }) => {
        const code = vue ? examples.vue : examples.react
        return (
          <div key={title}>
            <h3>{title}</h3>
            <pre>
              <code>{code}</code>
            </pre>
            <div data-not-typeset>
              <CopySource source={code} label={"Copy " + title.toLowerCase()} />
            </div>
          </div>
        )
      })}
      <p>
        Set <code>{vue ? "left-width" : "leftWidth"}</code> and{" "}
        <code>{vue ? "right-width" : "rightWidth"}</code> in pixels. Add{" "}
        <code>resizable</code> to enable the dividers. Panels stack when the
        layout is narrower than 800 px with one side or 920 px with both.
      </p>
      <h2>Record list and nested details</h2>
      <p>
        In the <Link href={related}>project browser example</Link>, open
        Projects to switch records. Choose Team, then View files to explore
        nested details.
      </p>
    </>
  )
}

export async function loadLayout({
  framework,
  topic,
}: {
  framework: Framework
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
    <article className="layout-article">
      <div className="article-tools">
        <Link href={related}>View in Blocks ↗</Link>
        <Link
          href={"/standalone/" + framework + "-" + preview + ".html"}
          target="_blank"
        >
          Open preview ↗
        </Link>
      </div>
      <header className="section-heading">
        <h1 className="page-title">{topic.title}</h1>
        <p className="layout-lead">{info.intro}</p>
      </header>
      <DocsBaseSwitcher
        base={framework}
        component={topic.slug}
        section="layouts"
      />
      <MobileLayoutNavigation path={topic.href} />
      <p className="layout-help">{info.tryIt}</p>
      <BlockViewer
        block={item}
        framework={framework}
        key={framework + topic.slug}
        eager
      />
      <div className="typeset article-prose">
        <ComponentInstallation
          layout
          name={topic.slug}
          framework={framework}
          key={topic.slug + framework}
        >
          <p>
            Save the component as{" "}
            <code>
              {projectFile(topic.slug + "." + frameworks[framework].extension)}
            </code>
            . Copy <code>spanui/</code> from the modular ZIP into{" "}
            <code>src/</code> to keep shared imports together. The standalone
            copy includes its own dependencies.
          </p>
          <div data-slot="layout-module">
            <ExportActions path={path} code={source} />
          </div>
        </ComponentInstallation>
        <h2>Usage</h2>
        {topic.slug === "split-layout" && (
          <SplitExamples framework={framework} related={related} />
        )}
        <pre>
          <code>{usage}</code>
        </pre>
        <div data-not-typeset>
          <CopySource source={usage} label="Copy usage" />
        </div>
        {topic.slug === "sidebar-provider" && (
          <>
            <h3>Custom widths</h3>
            <pre>
              <code>
                {framework === "vue"
                  ? `<SidebarProvider style="--sidebar-width: 300px; --sidebar-width-mobile: 270px; --sidebar-width-icon: 56px">
  <Sidebar />
  <SidebarInset><SidebarTrigger /></SidebarInset>
</SidebarProvider>`
                  : `<SidebarProvider style={{
  "--sidebar-width": "300px",
  "--sidebar-width-mobile": "270px",
  "--sidebar-width-icon": "56px"
}}>
  <Sidebar />
  <SidebarInset><SidebarTrigger /></SidebarInset>
</SidebarProvider>`}
              </code>
            </pre>
          </>
        )}
        {info.notes.map((note) => (
          <p key={note}>{note}</p>
        ))}
        {!(topic.slug in extraGuides) && (
          <>
            <h2>Remember a layout</h2>
            <p>
              Pass an optional <code>storageKey</code> to the shell, split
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
