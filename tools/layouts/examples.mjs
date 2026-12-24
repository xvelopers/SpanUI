import { chartExample, metricExample } from "../blocks.mjs"
import { blockIconPath, icon } from "../examples/shared.mjs"

// Each preview is also the source of the Code tab and both copy formats.
const tileStyle = `
.demo-tile {
 display:grid;place-items:center;min-width:0;min-height:48px;box-sizing:border-box;
 border-radius:9px;border:1px solid var(--border,light-dark(#e5e5e5,#ffffff20));
 background:var(--muted,light-dark(#f5f5f5,#222));
 color:var(--muted-foreground,light-dark(#555,#bbb));font-size:13px;font-weight:500;
 font-variant-numeric:tabular-nums;
}`
function tile(label, style = "") {
  return (
    '<div className="demo-tile"' +
    (style ? ' style="' + style + '"' : "") +
    ">" +
    label +
    "</div>"
  )
}
function tiles(count) {
  return Array.from({ length: count }, (_, i) => tile(i + 1)).join("")
}
function example(title, height, body, css = "", logic = "") {
  return { title, height, body, css, logic, parts: [] }
}
function rows(title, height, sections, css = "") {
  return example(
    title,
    height,
    '<div className="demo-rows">' +
      sections
        .map(
          ([label, body]) =>
            "<section><h2>" + label + "</h2>" + body + "</section>"
        )
        .join("") +
      "</div>",
    tileStyle +
      `
 .demo-rows{display:grid;grid-template-columns:minmax(0,1fr);gap:20px;width:100%;padding:clamp(0px,1vw,12px);box-sizing:border-box}
 .demo-rows h2{margin:0 0 9px;font-size:13px;line-height:18px;font-weight:500}
 ` +
      css
  )
}

const grid = rows(
  "Column layouts",
  680,
  [
    ...[2, 3, 4].map((n, i) => [
      n + " columns · " + [8, 16, 24][i] + " px gap",
      "<Grid columns={" +
        n +
        '} gap="' +
        ["sm", "md", "lg"][i] +
        '">' +
        tiles(n) +
        "</Grid>",
    ]),
    [
      "Column span",
      "<Grid columns={3}>" +
        tile("1", "grid-column:span 2") +
        tile("2") +
        "</Grid>",
    ],
    [
      "Nested grid",
      "<Grid columns={2}>" +
        tile("1") +
        '<Grid columns={2} gap="sm">' +
        tile("2a") +
        tile("2b") +
        "</Grid></Grid>",
    ],
    [
      "Responsive columns",
      '<Grid columns={4} responsive gap="sm">' + tiles(4) + "</Grid>",
    ],
  ],
  "@media(max-width:640px){.demo-rows{gap:16px}.demo-rows .demo-tile{min-height:36px}}"
)
const stack = rows(
  "Vertical spacing",
  580,
  ["sm", "md", "lg"].map((size, i) => [
    ["Small · 8 px", "Medium · 16 px", "Large · 24 px"][i],
    '<Stack gap="' + size + '">' + tiles(2) + "</Stack>",
  ])
)
const inline = rows(
  "Horizontal alignment",
  390,
  ["start", "between", "end"].map((value, i) => [
    ["Start", "Space between", "End"][i],
    '<Inline justify="' + value + '">' + tiles(3) + "</Inline>",
  ]),
  ".demo-rows .demo-tile{width:clamp(56px,22%,112px)}"
)
const container = rows(
  "Maximum width",
  480,
  ["sm", "md", "lg", "full"].map((size, i) => [
    ["Small", "Medium", "Large", "Full width"][i],
    '<Container size="' +
      size +
      '">' +
      tile(["352 px", "960 px", "1280 px", "100%"][i]) +
      "</Container>",
  ])
)
const header = example(
  "Header variations",
  270,
  `<div className="headers">
 <PageHeader><h1>Overview</h1></PageHeader>
 <PageHeader><h1>Projects</h1><small>12 projects</small></PageHeader>
 <PageHeader><h1>Settings</h1><small>Saved just now</small></PageHeader>
 </div>`,
  `.headers{width:100%;display:grid;gap:14px}
 .headers small{color:var(--muted-foreground,light-dark(#737373,#aaa))}
 .headers h1:only-child{padding:0;border:0}`
)
const pageContent = example(
  "Content padding",
  300,
  '<PageContent className="bounds">' +
    tile("Main content", "min-height:160px") +
    "</PageContent>",
  tileStyle +
    ".bounds{box-sizing:border-box;width:100%;border:1px dashed var(--border,light-dark(#ccc,#555));border-radius:12px}"
)
const panel = example(
  "Inset panel",
  386,
  `<AppShell><Sidebar collapsible="offcanvas" aria-label="Navigation" data-shell-nav=""><SidebarHeader>Navigation</SidebarHeader>
 <SidebarContent aria-label="Sections">
 <SidebarMenuItem data-close-nav="" aria-label="Overview">${icon("LayoutGrid")}<span>Overview</span></SidebarMenuItem>
 </SidebarContent></Sidebar><DashboardLayout>
 <PageHeader><Button variant="ghost" size="icon-sm" data-shell-toggle="" aria-label="Toggle navigation">${icon("PanelLeft")}</Button><h1>Overview</h1><small>Workspace</small></PageHeader>
 <PageContent><Stack><Grid columns={3}>${tiles(3)}</Grid>${tile("Content", "min-height:150px")}</Stack></PageContent>
 </DashboardLayout></AppShell>`,
  tileStyle +
    ".pl-shell:has(>[data-shell-inset]){min-height:0}.pl-shell:not([data-compact]) > .ui-sidebar[data-shell-nav]{height:100%}"
)
const auth = example(
  "Split sign-in layout",
  410,
  `<AuthLayout variant="split">
 <div className="form-side"><Container size="sm"><Stack>
 ${tile("Logo")}${tile("Form", "min-height:140px")}${tile("Action")}
 </Stack></Container></div>
 <aside className="cover">${tile("Cover", "height:100%")}</aside>
 </AuthLayout>`,
  tileStyle +
    `.pl-auth-layout[data-variant=split] .form-side{padding:32px 20px;min-height:0}
 .pl-auth-layout[data-variant=split]{min-height:0;border:1px solid var(--border,light-dark(#e5e5e5,#444));border-radius:12px;overflow:hidden}
 .cover .demo-tile{border:0;border-radius:0}`
)
const metric = example(
  "Metric cards",
  424,
  '<div className="figures">' + metricExample + "</div>",
  `
 .figures{width:min(100%,660px);display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,246px),1fr));gap:18px}
 .figures p{margin:0}`
)
const chart = {
  ...example(
    "Visitor trends",
    480,
    chartExample.body,
    `
 .activity{box-sizing:border-box;width:100%;max-width:940px}
 .activity :is(h2,p){margin:0}.activity h2{font-size:16px;line-height:24px;font-weight:600}
 .activity p{color:var(--muted-foreground,light-dark(#737373,#aaa))}
 .activity [hidden]{display:none}
 `
  ),
  ...chartExample,
}

const glyphs = {
  Projects: "Folder",
  Inbox: "Inbox",
  Reports: "ChartBar",
  Settings: "SlidersHorizontal",
  Team: "Users",
}
function menu(labels, active) {
  return labels
    .map(
      (label) =>
        '<SidebarMenuItem aria-label="' +
        label +
        '"' +
        (active === label ? ' aria-current="page"' : "") +
        ">" +
        (glyphs[label] ? icon(glyphs[label]) : "") +
        "<span>" +
        label +
        "</span></SidebarMenuItem>"
    )
    .join("")
}
const selectItem = `root.addEventListener("click",event=>{
 const item=(event.target as Element).closest("button[data-nav]")
 if(!item)return
 root.querySelector("[aria-current]")?.removeAttribute("aria-current")
 item.setAttribute("aria-current","page")
},{signal})`
function snippet(title, height, body, logic = "", css = "") {
  return example(
    title,
    height,
    '<Sidebar className="sample" aria-label="' +
      title +
      '">' +
      body +
      "</Sidebar>",
    `
 .sample.ui-sidebar{box-sizing:border-box;width:min(100%,304px);min-height:0;border:1px solid var(--border,light-dark(#e5e5e5,#ffffff20));border-radius:12px;padding:12px}
 .sample button,.sample summary{cursor:pointer}
 ` + css,
    logic
  )
}
const workspaces = [
  ["Acme Inc.", "Enterprise", "LayersIcon", "#374151"],
  ["Northwind Studio", "Business", "GalleryVerticalEndIcon", "#4f46e5"],
  ["Orbit Labs", "Pro", "GlobeIcon", "#0f766e"],
  ["Personal", "Free", "UserRoundIcon", "#9333ea"],
]
const workspaceSetup = `const workspaces = [
  ${workspaces.map(([name, plan, glyph, color]) => `{name:"${name}", plan:"${plan}", icon:${glyph}, color:"${color}"}`).join(",\n")}
]`
function workspaceSwitcher(vue) {
  function workspaceRow(item) {
    const badge = vue
      ? `<span className="workspace-icon" :style="{backgroundColor: ${item}.color}"><component :is="${item}.icon" /></span>`
      : `<span className="workspace-icon" style={{backgroundColor: ${item}.color}}><${item}.icon /></span>`
    const label = vue
      ? `{{ ${item}.name }}<small>{{ ${item}.plan }}</small>`
      : `{${item}.name}<small>{${item}.plan}</small>`
    return badge + `<span className="workspace-label">${label}</span>`
  }
  const options = vue
    ? `<DropdownMenuItem v-for="workspace in workspaces" :key="workspace.name"
         :aria-current="workspace === active ? 'true' : undefined" @click="active = workspace">
         ${workspaceRow("workspace")}
         <CheckIcon v-if="workspace === active" />
       </DropdownMenuItem>`
    : `{workspaces.map(workspace => (
         <DropdownMenuItem key={workspace.name} aria-current={workspace === active || undefined}
           onClick={() => setActive(workspace)}>
           ${workspaceRow("workspace")}
           {workspace === active && <CheckIcon />}
         </DropdownMenuItem>
       ))}`
  return example(
    "Workspace switcher",
    326,
    `<Sidebar className="workspace-sidebar" aria-label="Workspace switcher">
     <SidebarHeader className="workspace-switcher">
       <DropdownMenu>
         <DropdownMenuTrigger variant="ghost">
           ${workspaceRow("active")}
           ${icon("ChevronsUpDown")}
         </DropdownMenuTrigger>
         <DropdownMenuContent>
           <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
           ${options}
         </DropdownMenuContent>
       </DropdownMenu>
     </SidebarHeader>
     </Sidebar>`,
    `
    .workspace-sidebar.ui-sidebar{width:min(100%,304px);min-height:0;padding:0;border:1px solid var(--border,light-dark(#e5e5e5,#ffffff20));border-radius:12px}
    .workspace-switcher.pl-sidebar-header{padding:0;container-type:inline-size}
    .workspace-switcher .ui-dropdown-menu-trigger{width:100%;height:auto;min-width:0;padding:10px 12px;border-radius:11px}
    .workspace-switcher .ui-dropdown-menu-panel{width:100cqi}
    .workspace-switcher .ui-dropdown-menu-item{padding:7px 8px}
    .workspace-switcher button{gap:10px;text-align:start;cursor:pointer}
    .workspace-icon{display:grid;place-items:center;flex:none;width:32px;height:32px;border-radius:8px;color:white}
    .workspace-icon svg{width:18px;height:18px}
    .workspace-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;line-height:18px;font-weight:600}
    .workspace-label small{display:block;font-size:12px;line-height:16px;font-weight:400;color:var(--muted-foreground,light-dark(#666,#aaa))}
    .workspace-switcher button>svg{flex:none;width:16px;height:16px}
    `
  )
}
function sidebarComposition(title) {
  return example(
    title,
    410,
    `<SidebarProvider variant="flat">
  <Sidebar collapsible="icon" aria-label="Workspace">
    <SidebarHeader><div className="docbrand"><i><LayersIcon /></i><span>Acme Inc.</span></div><SidebarClose /></SidebarHeader>
    <SidebarContent aria-label="Navigation">
      <SidebarGroup>
        <SidebarGroupLabel>Workspace</SidebarGroupLabel>
        <SidebarMenu>
          <SidebarMenuButton aria-label="Inbox" aria-current="page"><InboxIcon /><span>Inbox</span></SidebarMenuButton>
          <SidebarSubmenu open>
            <summary aria-label="Projects"><FolderIcon /><span>Projects</span><ChevronRightIcon /></summary>
            <SidebarMenuSub><SidebarMenuButton aria-label="Active">Active</SidebarMenuButton></SidebarMenuSub>
          </SidebarSubmenu>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
    <SidebarRail />
  </Sidebar>
  <SidebarInset><PageHeader><SidebarTrigger /><h1>Workspace</h1></PageHeader></SidebarInset>
</SidebarProvider>`,
    ".pl-sidebar-provider{min-height:340px;border:1px solid var(--border,#8884);border-radius:12px}",
    selectItem
  )
}
const sidebarExamples = {
  "sidebar-provider": sidebarComposition(
    "Manage collapse state and the mobile drawer for one primary sidebar."
  ),
  "sidebar-trigger": sidebarComposition(
    "Toggle the primary sidebar from your page header."
  ),
  "sidebar-close": sidebarComposition(
    "Dismiss the mobile sidebar and return focus to the trigger."
  ),
  "sidebar-rail": sidebarComposition(
    "Toggle icon mode from the inside edge of a sidebar."
  ),
  "sidebar-inset": sidebarComposition(
    "Give the main content its own flexible panel beside navigation."
  ),
  "sidebar-menu": sidebarComposition(
    "Stack sidebar actions and disclosures with consistent spacing."
  ),
  "sidebar-menu-button": sidebarComposition(
    "Display an action with an icon, label and current page state."
  ),
  "sidebar-menu-sub": sidebarComposition(
    "Indent the nested actions of a sidebar disclosure."
  ),
  "sidebar-group-label": sidebarComposition(
    "Label a section of sidebar navigation."
  ),
  "sidebar-header": {
    ...workspaceSwitcher(false),
    vue: workspaceSwitcher(true).body,
    icons: workspaces.map(([, , glyph]) => glyph),
    client: true,
    setup: workspaceSetup,
    reactSetup: "const [active, setActive] = React.useState(workspaces[0])",
    vueSetup: `import { shallowRef } from "vue"
      ${workspaceSetup}
      const active = shallowRef(workspaces[0])`,
  },
  "sidebar-footer": snippet(
    "Account details",
    230,
    '<div className="space" aria-hidden="true"></div><SidebarFooter><i className="initials">JD</i><span>Jamie Davis<small>jamie@example.com</small></span></SidebarFooter>',
    "",
    ".sample .space{min-height:64px;border-bottom:1px dashed var(--border,light-dark(#ddd,#444))}"
  ),
  "sidebar-content": snippet(
    "Navigation links",
    280,
    '<SidebarContent aria-label="Workspace">' +
      menu(["Inbox", "Projects", "Reports", "Team", "Settings"], "Projects") +
      "</SidebarContent>",
    selectItem
  ),
  "sidebar-group": snippet(
    "Grouped links",
    386,
    '<SidebarContent aria-label="Menu"><SidebarGroup><span className="group-title">Workspace</span>' +
      menu(["Inbox", "Projects", "Reports"], "Inbox") +
      '</SidebarGroup><SidebarGroup><span className="group-title">Account</span>' +
      menu(["Team", "Settings"]) +
      "</SidebarGroup></SidebarContent>",
    selectItem
  ),
  "sidebar-menu-item": snippet(
    "Menu item states",
    225,
    menu(["Inbox", "Projects"], "Inbox") +
      "<SidebarMenuItem disabled>" +
      icon(glyphs.Reports) +
      "<span>Reports</span></SidebarMenuItem>",
    selectItem,
    ".sample button:disabled{opacity:.45;cursor:not-allowed}"
  ),
  "sidebar-submenu": snippet(
    "Expandable menus",
    315,
    ["Projects", "Reports"]
      .map(
        (label, i) =>
          "<SidebarSubmenu " +
          (i ? "" : "open") +
          "><summary>" +
          icon(glyphs[label]) +
          "<span>" +
          label +
          "</span>" +
          icon("ChevronRight") +
          '</summary><div className="branch">' +
          menu(i ? ["Weekly", "Monthly"] : ["Active", "Archived"]) +
          "</div></SidebarSubmenu>"
      )
      .join(""),
    selectItem
  ),
  "sidebar-layout": example(
    "Sidebar and content",
    360,
    `<SidebarLayout variant="inset">
 <div className="content-row">
 <Sidebar aria-label="Navigation">${tile("Sidebar", "height:100%")}</Sidebar>
 <section className="rail">${tile("Content", "height:100%")}</section>
 </div></SidebarLayout>`,
    tileStyle +
      `
 .pl-sidebar-layout{min-height:300px;border-radius:12px}
 .pl-sidebar-layout .content-row>.ui-sidebar{height:300px;width:32%}
 .pl-sidebar-layout .rail{padding:10px}
 .pl-sidebar-layout .rail .demo-tile{background:transparent;border:none}
 @media(max-width:850px){.pl-sidebar-layout .rail{min-height:300px}}`
  ),
}
const block = example(
  "Block controls",
  356,
  `<BlockPage nav={false}>
 <Block iconPath="${blockIconPath("FileText")}" id="notes" title="Notes"><Textarea aria-label="Notes" placeholder="Add a note…" rows={3}/></Block>
 <Block iconPath="${blockIconPath("ListChecks")}" id="tasks" title="Tasks" count={1}><label style="display:flex;align-items:center;gap:8px"><Checkbox/>Review notes</label></Block>
 <Block iconPath="${blockIconPath("Clock")}" id="activity" title="Activity" placement="links" lazy>${tile("Recent activity")}</Block>
 </BlockPage>`,
  tileStyle + ".pl-page .ui-textarea{width:100%;box-sizing:border-box}"
)

function splitPreview(vue) {
  const toggle = (label, state, setter) =>
    `<Button variant="outline"${
      vue
        ? ` :aria-pressed="${state}" @click="${state} = !${state}"`
        : ` aria-pressed={${state}} onClick={()=>${setter}(!${state})}`
    }>${label}</Button>`
  const filters = `<div className="split-filters"><strong>Stage</strong>
    ${toggle("In review only", "inReview", "setInReview")}</div>`
  const summary = `<div className="split-summary"><strong>Project summary</strong>
    <dl><div><dt>Projects</dt><dd>${vue ? "{{ inReview ? 2 : 3 }}" : "{inReview ? 2 : 3}"}</dd></div>
    <div><dt>In review</dt><dd>2</dd></div></dl></div>`
  const draft =
    '<li>Summer lookbook <Badge variant="outline">Draft</Badge></li>'
  const results = `<strong>Projects</strong><ul>
    <li>Fjord Coffee rebrand <Badge variant="secondary">Review</Badge></li>
    ${vue ? draft.replace("<li>", '<li v-if="!inReview">') : `{!inReview && ${draft}}`}
    <li>Studio website <Badge variant="secondary">Review</Badge></li>
  </ul>`
  return `<div className="split-demo">
    <div className="split-toolbar">
      ${toggle("Filters", "left", "setLeft")}
      ${toggle("Summary", "right", "setRight")}
    </div>
    ${
      vue
        ? `<SplitLayout resizable :left-width="240" :right-width="300">
          <template #left v-if="left">${filters}</template>
          ${results}
          <template #right v-if="right">${summary}</template>
        </SplitLayout>`
        : `<SplitLayout resizable leftWidth={240} rightWidth={300}
          left={left && ${filters}} right={right && ${summary}}>
          ${results}
        </SplitLayout>`
    }
  </div>`
}

const split = {
  ...example(
    "Project filters and summary",
    370,
    splitPreview(false),
    `.split-demo{width:100%;border:1px solid var(--border,light-dark(#e5e5e5,#ffffff20));border-radius:12px;overflow:hidden;box-sizing:border-box}
    .split-toolbar{display:flex;justify-content:space-between;gap:8px;padding:12px 20px;border-bottom:1px solid var(--border,light-dark(#e5e5e5,#ffffff20))}
    .split-demo [aria-pressed=true]{background:var(--muted,light-dark(#f5f5f5,#262626));box-shadow:none}
    .split-demo strong{font-size:16px;font-weight:600;letter-spacing:-.02em}
    .split-filters{display:grid;gap:20px;padding:0 24px 20px}
    .split-summary{padding:8px}
    .split-demo :is(ul,dl){margin:8px 0 0;padding:0}
    .split-demo :is(li,dl>div){display:flex;align-items:center;justify-content:space-between;gap:8px;padding-block:14px}
    .split-demo :is(li,dl>div)+*{border-top:1px solid var(--pl-border)}
    .split-demo dt{color:var(--pl-muted)}
    .split-demo dd{margin:0;font-weight:600}
    .split-demo [data-stacked] .split-filters{display:flex;align-items:center;justify-content:space-between;padding:0 16px 16px}
    .split-demo [data-stacked] .split-summary{padding:0}`
  ),
  client: true,
  vue: splitPreview(true),
  vueSetup: `import {ref} from "vue"
    const left=ref(true), right=ref(true), inReview=ref(false)`,
  reactSetup: `const [left,setLeft]=React.useState(true)
    const [right,setRight]=React.useState(true)
    const [inReview,setInReview]=React.useState(false)`,
}

export const layoutExamples = {
  "split-layout": split,
  stack,
  inline,
  grid,
  container,
  "page-header": header,
  "page-content": pageContent,
  "dashboard-layout": panel,
  "auth-layout": auth,
  "chart-panel": chart,
  "metric-card": metric,
  ...sidebarExamples,
  block,
}
