import { layoutBlocks } from "./layouts/demos.mjs"
import { formBlocks, field, validationImport } from "./forms.mjs"
import { icon } from "./examples/shared.mjs"

const glyphs = {
  brand: "TablerInnerShadowTop",
  panel: "PanelLeft",
  home: "House",
  chart: "ChartBar",
  folder: "Folder",
  file: "FileText",
  people: "Users",
  plus: "Plus",
  mail: "Mail",
  layers: "Layers",
  next: "ChevronRight",
  up: "TablerTrendingUp",
  down: "TablerTrendingDown",
  inbox: "Inbox",
  clock: "Clock",
  star: "Star",
  sliders: "SlidersHorizontal",
  calendar: "Calendar",
  lock: "Lock",
  close: "X",
  dashboard: "TablerDashboard",
  lifecycle: "TablerListDetails",
  analytics: "TablerChartBar",
  projects: "TablerFolder",
  team: "TablerUsers",
  database: "TablerDatabase",
  reports: "TablerReport",
  word: "TablerFileWord",
  quick: "TablerCirclePlusFilled",
  message: "TablerMail",
}
const svg = (name) => icon(glyphs[name])
const brand = '<strong className="brand">' + svg("brand") + "Acme Inc.</strong>"
// Shared templates generate independent files with no runtime imports beyond their listed components.
const blocks = {}
function register(group, index, settings) {
  const name = group + "-" + String(index).padStart(2, "0")
  blocks[name] = { height: 660, ...settings }
}
const coverCSS = `.pl-auth-layout{ & .cover{position:relative;overflow:hidden;background:radial-gradient(circle at 68% 28%,#fdf7ea 0 35px,transparent 36px),linear-gradient(152deg,#596575,#d8d1c5 54%,#998474)}
 & .cover svg{position:absolute;width:100%;height:65%;inset:auto 0 0}}`
const mountain =
  '<div className="cover" aria-hidden="true"><svg viewBox="0 0 500 450" preserveAspectRatio="none"><path fill="#9d968c" d="M0 180L90 90 140 107 225 40 270 82 360 112 430 153 500 165V450H0Z"/><path fill="#6e7476" d="M0 130L90 163 156 138 250 190 400 112 460 87 500 92V450H0Z"/><path fill="#474e56" d="M0 230L100 192 245 250 350 230 500 150V450H0Z"/><path fill="#222b32" d="M0 218Q190 255 320 318L500 237V450H0Z"/><path fill="#11171e" d="M0 390 120 331 200 354 360 295 500 280V450H0Z"/></svg></div>'
const authLogic = `
const form=useForm({
 mode:"blur",
 rules:{confirm:matchesField("password","Passwords must match.")},
 success:"Form validated. Connect your authentication service to continue.",
 async submit(data,signal,form){form.dispatchEvent(new CustomEvent("spanui:submit",{detail:data,bubbles:true}))},
 mount(form,signal){
const status=form.querySelector("output")!
const password=form.querySelector<HTMLInputElement>("[name=password]")
form.querySelectorAll<HTMLButtonElement>("[data-provider]").forEach(b=>b.addEventListener("click",()=>{
status.textContent="Connect "+b.dataset.provider+" to enable this sign-in method."
},{signal}))
form.querySelector("[data-recovery]")?.addEventListener("click",()=>{
 const email=form.querySelector<HTMLInputElement>("[name=email]")!
 if(email.reportValidity())status.textContent="Connect your password reset service to send a recovery email."
},{signal})
const swap=form.querySelector<HTMLButtonElement>("[data-switch]")!
swap.addEventListener("click",()=>{
 const creating=form.querySelector("[data-signup]")!.hasAttribute("hidden")
 form.reset()
 status.textContent=""
 for(const field of form.querySelectorAll<HTMLElement>("[data-signup]")){
 field.hidden=!creating
 field.querySelector("input")!.disabled=!creating
 }
 if(password)password.autocomplete=creating?"new-password":"current-password"
 form.querySelector("h1")!.textContent=creating?"Create your account":"Welcome back"
 form.querySelector("header p")!.textContent=creating?"Enter your details to get started.":"Enter your email to sign in."
 form.querySelector("[type=submit]")!.textContent=creating?"Create account":"Sign in"
 form.querySelector("[data-prompt]")!.textContent=creating?"Already have an account? ":"New to Acme? "
 swap.textContent=creating?"Sign in":"Sign up"
 const reset=form.querySelector<HTMLElement>("[data-recovery]")
 if(reset)reset.hidden=creating
},{signal})
}})`
const dimensions = [
  "a centered card",
  "a split layout",
  "a muted background",
  "an illustrated panel",
  "email only",
]
for (const mode of ["login", "signup"]) {
  for (let i = 1; i <= 5; i++) {
    const create = mode === "signup",
      simple = i === 5 && !create,
      card = i === 1 || i === 3,
      split = i === 2,
      feature = i === 4
    const extra = (name, type, label) =>
      field(
        name,
        label,
        'required type="' +
          type +
          '" autoComplete="' +
          (type === "password" ? "new-password" : "name") +
          '" ' +
          (create ? "" : "disabled"),
        "",
        "Input",
        { attributes: 'data-signup="" ' + (create ? "" : "hidden") }
      )
    const fields =
      extra("name", "text", "Full name") +
      field(
        "email",
        "Email",
        'placeholder="name@example.com" autoComplete="email" type="email" required'
      ) +
      (simple
        ? ""
        : field(
            "password",
            "Password",
            'type="password" autoComplete="' +
              (create ? "new-password" : "current-password") +
              '" required minLength={8}',
            "",
            "Input",
            {
              action:
                '<Button variant="link" className="link" type="button" data-recovery="" ' +
                (create ? "hidden" : "") +
                ">Forgot password?</Button>",
            }
          ) + extra("confirm", "password", "Confirm password"))
    const social = i >= 4 ? ["Apple", "Google", "GitHub"] : ["Google"]
    const providers =
      '<div className="providers">' +
      social
        .map(
          (p) =>
            '<Button variant="outline" type="button" data-provider="' +
            p +
            '" aria-label="Continue with ' +
            p +
            '">' +
            (social.length > 1 ? p : "Continue with " + p) +
            "</Button>"
        )
        .join("") +
      "</div>"
    const or = '<div className="or">Or continue with</div>'
    const form =
      '<form><header className="' +
      (card ? "" : "center") +
      '"><h1>' +
      (create ? "Create your account" : "Welcome back") +
      "</h1><p>" +
      (create
        ? "Enter your details to get started."
        : "Enter your email to sign in.") +
      "</p></header>" +
      (create && i === 5 ? providers + or : "") +
      fields +
      '<Button type="submit">' +
      (create ? "Create account" : simple ? "Continue with email" : "Sign in") +
      "</Button>" +
      (simple || (create && i === 5) ? "" : or + providers) +
      '<p className="foot"><span data-prompt="">' +
      (create ? "Already have an account? " : "New to Acme? ") +
      '</span><Button variant="link" type="button" data-switch="" className="link">' +
      (create ? "Sign in" : "Sign up") +
      '</Button></p><output role="status" aria-live="polite"/></form>'
    const box =
      '<Container size="sm">' +
      (card
        ? '<Card size="lg"><CardContent>' + form + "</CardContent></Card>"
        : form) +
      "</Container>"
    const side =
      '<div className="form-side">' +
      (split ? brand : "") +
      box +
      "</div>" +
      mountain
    const body =
      (split
        ? '<AuthLayout variant="split">'
        : feature
          ? '<AuthLayout variant="panel">'
          : i === 3
            ? '<AuthLayout className="tinted">'
            : "<AuthLayout>") +
      (split
        ? side
        : feature
          ? '<div className="feature">' + side + "</div>"
          : (i !== 1 ? brand : "") + box) +
      (i >= 3
        ? '<p className="policy">By continuing, you agree to our Terms of Service and Privacy Policy.</p>'
        : "") +
      "</AuthLayout>"
    register(mode, i, {
      title:
        (create ? "Signup" : "Login") +
        " with " +
        (create && i === 5 ? "social providers" : dimensions[i - 1]),
      body: body.replace("<form>", "<form ref={form.ref}>"),
      vue: body
        .replace("<form>", '<form :ref="form.ref">')
        .replaceAll(/aria-describedby=\{([^}]+)\}/g, ' :aria-describedby="$1"')
        .replaceAll("autoComplete=", "autocomplete=")
        .replaceAll("minLength=", "minlength="),
      setup: validationImport + 'import {matchesField} from "./validators"\n',
      reactSetup: "const uid=React.useId()\n" + authLogic,
      vueSetup:
        validationImport +
        'import {matchesField} from "./validators"\nimport {useId} from "vue"\nconst uid=useId()\n' +
        authLogic,
      css: split || feature ? coverCSS : "",
      client: true,
      parts: ["button", "input", ...(card ? ["card"] : [])],
      height: create ? 790 : 660,
    })
  }
}
// Each sidebar example only includes styles for the features it renders.
const breadcrumbs = ` & .breadcrumbs{display:flex;align-items:center;gap:12px;color:var(--soft);font-size:14px}
 & .topline .breadcrumbs h1{font-size:14px;border:0;padding:0;color:var(--foreground,light-dark(black,white));font-weight:400}
 & .breadcrumbs svg{width:12px}
 @media(max-width:520px){& .breadcrumbs span,& .breadcrumbs svg{display:none}}`
const overlay = (
  target,
  width = ""
) => ` & ${target}{${width}color:inherit;background:var(--paper);border:1px solid var(--line);border-radius:16px;box-shadow:0 10px 32px #0002;padding:0;max-width:94%;max-height:90svh}
 & ${target} .ui-sidebar{position:static;max-height:85svh}`
const sidebarStyles = {
  3: ` & .doc-list{margin:8px 0}
 & .doc-list>span{display:block;font-weight:500;padding:6px 8px}
 & .doc-list button{min-height:28px;padding-block:4px}
 & .doc-list .branch{display:grid;gap:4px}
 & .ui-sidebar[data-collapsed=true] .doc-list>span{display:none}
 & .branch{border-inline-start:1px solid var(--line);margin:2px 0 6px 16px;padding-inline-start:10px}`,
  6: ` & .ui-sidebar details.flyout{position:relative}
 & .flyout .branch{background:var(--paper);margin:4px;padding:6px;box-shadow:0 4px 15px #0001;position:absolute;inset:100% 0 auto;z-index:2;border:1px solid var(--line);border-radius:10px}`,
  9: ` & .folders{padding:8px;background:var(--paper);border-inline-end:1px solid var(--line);width:236px}
 & .folders button{margin-top:4px}
 & .folders button:first-child{font-weight:600}`,
  10: overlay("[popover]") + ` & [popover]{margin:56px 0 0 16px}`,
  12:
    ` & .ui-sidebar .ui-calendar header button{min-height:0} & .ui-sidebar .ui-calendar{max-width:100%;border:0;box-shadow:none;background:transparent}` +
    " & [data-collapsed=true] .ui-calendar{display:none}",
  13:
    overlay("dialog", "width:640px;") +
    `  & dialog::backdrop{background:#0005}
 & .settings h2{font-size:18px}
 & dialog[open] .settings{display:flex}
 & .settings-body{flex:1;padding:24px;gap:20px;align-content:start}
 & .settings label{display:flex;align-items:center;gap:7px;font-weight:500}

 @media(max-width:850px){
  & .settings{flex-direction:column}
  & .settings .ui-sidebar{width:100%!important}
 }`,
  15: ` & .ui-sidebar.aux{width:218px}`,
  16: ` & .global-bar{position:sticky;top:0;z-index:3;display:flex;gap:18px;align-items:center;padding:10px 20px;width:100%;border-bottom:1px solid var(--line);background:var(--paper)}
 & .global-bar input{max-width:400px;margin:auto}
 &.with-bar{flex-direction:column}
 &.with-bar .ui-sidebar{top:54px}
 @media(max-width:850px){
  & .global-bar .brand{font-size:0}
 }`,
}
function sidebarCss(i) {
  const rules = [
    [3, 7].includes(i) && breadcrumbs,
    i === 9 && " & .ui-sidebar[data-collapsed=true] + .folders{display:none}",
    [9, 15].includes(i) &&
      ` @media(max-width:850px){
  & .folders,& .ui-sidebar.aux{display:none}
 }`,
    sidebarStyles[i],
  ]
    .filter(Boolean)
    .join("\n")
  return rules ? ".workspace-block{" + rules + "}" : ""
}
const groups = [
  [
    "Workspace",
    [
      ["home", "Overview"],
      ["layers", "Projects"],
      ["clock", "Activity"],
      ["people", "Team"],
    ],
  ],
  [
    "Resources",
    [
      ["folder", "Library"],
      ["file", "Documents"],
      ["star", "Favorites"],
    ],
  ],
  [
    "Account",
    [
      ["sliders", "Preferences"],
      ["lock", "Security"],
    ],
  ],
]
const nested = [
  [
    "layers",
    "Getting started",
    ["Introduction", "Installation", "Quick start"],
  ],
  [
    "folder",
    "Build your app",
    ["Routing", "Components", "Data fetching", "Styling"],
  ],
  ["file", "API reference", ["Functions", "Configuration", "CLI"]],
  ["clock", "Releases", ["Changelog", "Migration"]],
]
const leaf = (name, glyph) =>
  '<SidebarMenuItem aria-label="' +
  name +
  '">' +
  (glyph ? svg(glyph) : "") +
  "<span>" +
  name +
  "</span></SidebarMenuItem>"
function branch(name, glyph, children, open = false, kind = "") {
  return (
    '<SidebarSubmenu className="' +
    kind +
    '" ' +
    (open ? "open" : "") +
    '><summary title="' +
    name +
    '">' +
    svg(glyph) +
    "<span>" +
    name +
    "</span>" +
    svg("next") +
    '</summary><div className="branch">' +
    children +
    "</div></SidebarSubmenu>"
  )
}
const links = (items) => items.map(([g, name]) => leaf(name, g)).join("")
const search =
  '<Input type="search" aria-label="Search navigation" placeholder="Search…"/>'
const profile =
  '<SidebarFooter><i className="initials">JD</i><span>Jamie Davis<small>jamie@example.com</small></span></SidebarFooter>'
const sidebarToggle = (attribute) =>
  '<Button type="button" size="icon-sm" variant="ghost" ' +
  attribute +
  '="" aria-label="Toggle sidebar">' +
  svg("panel") +
  "</Button>"
const toggle = sidebarToggle("data-toggle")
const close =
  '<button type="button" data-close="" className="mobile-only close" aria-label="Close sidebar">' +
  svg("close") +
  "</button>"
const sidebar = (content, attrs = "", head = brand, foot = profile) =>
  "<Sidebar " +
  attrs +
  "><SidebarHeader>" +
  head +
  close +
  "</SidebarHeader>" +
  content +
  foot +
  "</Sidebar>"
const nav = (content) =>
  '<SidebarContent aria-label="Workspace">' +
  content +
  '<p className="empty-results" hidden>No matching items</p></SidebarContent>'
const grid =
  '<div className="loading-grid" aria-hidden="true"><div/><div/><div/><div/></div>'
const bar = (title, extra = "", action = toggle) =>
  '<PageHeader className="topline">' +
  action +
  '<h1 data-heading="">' +
  title +
  "</h1>" +
  extra +
  "</PageHeader>"
const navLogic = `
const aside=root.querySelector<HTMLElement>(".ui-sidebar")!
const heading=root.querySelector<HTMLElement>("[data-heading]")!
const trigger=root.querySelector<HTMLButtonElement>("[data-toggle]")
const compact=matchMedia("(max-width:850px)")
let collapsed=false
function syncNavigation(){
 aside.dataset.collapsed=String(!compact.matches && collapsed)
 if(!compact.matches) aside.dataset.mobile="false"
 trigger?.setAttribute("aria-expanded",String(compact.matches ? aside.dataset.mobile==="true" : !collapsed))
}
compact.addEventListener("change",syncNavigation,{signal})
syncNavigation()
function toggleSidebar(){
 if(compact.matches){
 aside.dataset.mobile=String(aside.dataset.mobile!=="true")
 trigger?.setAttribute("aria-expanded",aside.dataset.mobile)
 if(aside.dataset.mobile==="true")aside.querySelector<HTMLButtonElement>("[data-close]")?.focus()
 }else{
 if(aside.dataset.collapsible==="none")return
 collapsed=!collapsed
 syncNavigation()
 if(collapsed && aside.dataset.collapsible==="offcanvas" && aside.contains(document.activeElement))trigger?.focus()
 }
}
function closeSidebar(){
 if(aside.dataset.mobile!=="true")return
 aside.dataset.mobile="false"
 trigger?.setAttribute("aria-expanded","false")
 trigger?.focus()
}
trigger?.addEventListener("click",toggleSidebar,{signal})
aside.querySelector("[data-close]")?.addEventListener("click",closeSidebar,{signal})
root.addEventListener("keydown",event=>{
 if(event.key==="Escape")closeSidebar()
 if(trigger&&!event.defaultPrevented&&(event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="b"){event.preventDefault();toggleSidebar()}
},{signal})
root.addEventListener("click",event=>{
 const target=event.target as Element
 if(!aside.contains(target)&&!target.closest("[data-toggle]"))closeSidebar()
 const item=target.closest<HTMLElement>("[data-nav]")
 if(!item)return
 root.querySelectorAll("[data-nav]").forEach(node=>node.removeAttribute("aria-current"))
 item.setAttribute("aria-current","page")
 heading.textContent=item.getAttribute("aria-label")
 closeSidebar()
 item.closest<HTMLElement>("[popover]")?.hidePopover()
 item.closest<HTMLDetailsElement>(".flyout")?.removeAttribute("open")
},{signal})
const filter=root.querySelector<HTMLInputElement>("input[aria-label='Search navigation']")
filter?.addEventListener("input",()=>{
 const term=filter.value.trim().toLowerCase()
 let matches=0
 for(const item of aside.querySelectorAll<HTMLElement>("[data-nav]")){
 item.hidden=!item.textContent?.toLowerCase().includes(term)
 if(!item.hidden)matches++
 }
 for(const group of aside.querySelectorAll("details")){
 group.hidden=!group.querySelector("[data-nav]:not([hidden])")
 if(term&&!group.hidden)group.open=true
 }
 const empty=aside.querySelector<HTMLElement>(".empty-results")
 if(empty)empty.hidden=matches>0
},{signal})`

const sidebarTitles = [
  "Navigation grouped by section",
  "Collapsible navigation groups",
  "Documentation sidebar with submenus",
  "Floating sidebar with submenus",
  "Collapsible project submenus",
  "Dropdown navigation menus",
  "A sidebar that collapses to icons",
  "Inset workspace with secondary navigation",
  "Two collapsible navigation panels",
  "Navigation in a popover",
  "A collapsible project file tree",
  "Schedule with a calendar",
  "Settings in a dialog",
  "Navigation on the right",
  "Workspace with two sidebars",
  "Navigation with a sticky header",
]
for (let i = 1; i <= 16; i++) {
  let content = groups
    .map(([name, items], j) =>
      i === 2
        ? branch(
            name,
            ["layers", "folder", "sliders"][j],
            links(items),
            j === 0
          )
        : '<SidebarGroup><span className="group-title">' +
          name +
          "</span>" +
          links(items) +
          "</SidebarGroup>"
    )
    .join("")
  if ([3, 4, 5, 6, 7, 16].includes(i))
    content = nested
      .map(([g, name, children], j) =>
        branch(
          name,
          g,
          children.map((label) => leaf(label)).join(""),
          i === 3 || i === 4 || (i !== 6 && j === 0),
          i === 6 ? "flyout" : ""
        )
      )
      .join("")
  if (i === 3)
    content = nested
      .map(
        ([g, name, children], j) =>
          '<div className="doc-list"><span>' +
          name +
          '</span><div className="branch">' +
          (j === 1
            ? [
                "Routing",
                "Data fetching",
                "Rendering",
                "Caching",
                "Styling",
                "Optimization",
                "Configuration",
                "Testing",
                "Authentication",
                "Deployment",
                "Examples",
              ]
            : children
          )
            .map((label) => leaf(label))
            .join("") +
          "</div></div>"
      )
      .join("")
  if (i === 7)
    content =
      '<SidebarGroup><span className="group-title">Platform</span>' +
      [
        ["layers", "Playground", ["History", "Starred", "Settings"]],
        ["chart", "Models", ["Agents", "Providers"]],
        ["file", "Documentation", ["Introduction", "API"]],
        ["sliders", "Settings", ["General", "Members"]],
      ]
        .map(([g, n, list], j) =>
          branch(n, g, list.map((label) => leaf(label)).join(""), j === 0)
        )
        .join("") +
      "</SidebarGroup>"
  if (i === 7 || i === 16)
    content +=
      '<SidebarGroup><span className="group-title">Projects</span>' +
      links([
        ["folder", "Design system"],
        ["chart", "Analytics"],
        ["people", "Marketing"],
      ]) +
      "</SidebarGroup>"
  if (i === 8)
    content =
      links([
        ["inbox", "Inbox"],
        ["star", "Starred"],
        ["mail", "Sent"],
        ["file", "Drafts"],
      ]) +
      '<SidebarGroup><span className="group-title">Labels</span>' +
      links([
        ["folder", "Personal"],
        ["folder", "Work"],
      ]) +
      "</SidebarGroup>"
  if (i === 9)
    content = links([
      ["inbox", "Inbox"],
      ["star", "Flagged"],
      ["file", "Drafts"],
      ["mail", "Sent"],
    ])
  if (i === 11)
    content =
      branch(
        "src",
        "folder",
        branch(
          "components",
          "folder",
          leaf("button.tsx", "file") + leaf("input.tsx", "file"),
          true
        ) +
          branch(
            "pages",
            "folder",
            leaf("home.tsx", "file") + leaf("account.tsx", "file")
          ) +
          leaf("index.ts", "file"),
        true
      ) +
      branch("public", "folder", leaf("icon.svg", "file")) +
      leaf("README.md", "file")
  if (i === 12)
    content =
      '<Calendar><input type="hidden" name="date"/><div data-calendar="" role="group" aria-label="Choose date"/></Calendar><SidebarGroup><span className="group-title">Calendars</span>' +
      links([
        ["calendar", "Meetings"],
        ["calendar", "Personal"],
        ["calendar", "Team events"],
      ]) +
      "</SidebarGroup>"
  const title =
    i === 9
      ? "Inbox"
      : i === 12
        ? "Schedule"
        : i === 11
          ? "Explorer"
          : i === 8
            ? "Messages"
            : i === 3 || i === 4
              ? "Documentation"
              : "Workspace"
  const hasSearch = [1, 2, 4, 5, 6, 11, 14, 16].includes(i)
  const logo =
    '<div className="docbrand"><i>' +
    svg("layers") +
    "</i><span>" +
    (i === 3
      ? "Documentation<small>v1.0.0</small>"
      : "Acme Inc.<small>Enterprise</small>") +
    "</span></div>"
  let aside = sidebar(
    (hasSearch && i !== 16 ? search : "") + nav(content),
    ([7, 9].includes(i) ? 'collapsible="icon"' : 'collapsible="offcanvas"') +
      (i === 14 ? ' data-side="right"' : ""),
    logo,
    i === 3 ? "" : profile
  )
  let extra = ""
  let action = toggle
  let logic = navLogic
  if (i === 9) {
    aside +=
      '<Sidebar collapsible="none" className="folders"><SidebarHeader>Messages</SidebarHeader>' +
      nav(
        links([
          ["mail", "Project update"],
          ["mail", "Meeting notes"],
          ["mail", "New invitation"],
          ["mail", "Weekly summary"],
        ])
      ) +
      "</Sidebar>"
  }
  if (i === 12)
    logic +=
      '\naside.addEventListener("click",()=>{const date=aside.querySelector<HTMLInputElement>("input[name=date]")?.value;if(date)heading.textContent="Schedule · "+date},{signal})'
  if (i === 15)
    aside +=
      '<Sidebar collapsible="none" data-side="right" className="aux"><SidebarHeader>On this page</SidebarHeader>' +
      nav(
        links([
          ["file", "Summary"],
          ["people", "Contributors"],
          ["layers", "Related work"],
        ])
      ) +
      "</Sidebar>"
  if (i === 10 || i === 13) {
    const settings = i === 13
    const menus = sidebar(
      nav(
        links(groups[2][1]) +
          links([
            ["people", "Members"],
            ["mail", "Notifications"],
            ["layers", "Integrations"],
          ])
      ),
      'collapsible="none"',
      settings ? "Settings" : brand,
      ""
    )
    aside = settings
      ? '<dialog><div className="settings">' +
        menus +
        '<Stack className="settings-body"><Inline justify="between"><h2>Preferences</h2><Button size="icon-sm" variant="ghost" data-dismiss="" aria-label="Close settings">' +
        svg("close") +
        "</Button></Inline><label><Checkbox/>Email updates</label><label><Checkbox/>Desktop notifications</label></Stack></div></dialog>"
      : '<div popover="auto">' + menus + "</div>"
    action =
      '<Button variant="outline" data-open="">' +
      svg(settings ? "sliders" : "panel") +
      (settings ? "Settings" : "Navigation") +
      "</Button>"
    logic += settings
      ? `\nconst panel=root.querySelector("dialog")!
 panel.showModal()
 root.querySelector("[data-open]")!.addEventListener("click",()=>panel.showModal(),{signal})
 root.querySelector("[data-dismiss]")!.addEventListener("click",()=>panel.close(),{signal})
 panel.addEventListener("click",event=>{const target=(event.target as Element).closest("[data-nav]");if(target)panel.querySelector("h2")!.textContent=target.textContent},{signal})`
      : `\nconst panel=root.querySelector<HTMLElement>("[popover]")!
 panel.showPopover()
 root.querySelector("[data-open]")!.addEventListener("click",()=>panel.togglePopover(),{signal})`
  }
  if (i === 16) {
    extra =
      '<header className="global-bar">' +
      brand +
      search +
      "<span>JD</span></header>"
    logic += "\n"
  }
  const style =
    i === 4 ? "floating" : i === 16 ? "with-bar" : i === 8 ? "" : "flat"
  const toolbar = [3, 7].includes(i)
    ? '<PageHeader className="topline">' +
      toggle +
      '<div className="breadcrumbs" data-page-title=""><span>Build your app</span>' +
      svg("next") +
      '<h1 data-heading="">Data fetching</h1></div></PageHeader>'
    : bar(title, "", action)
  const body =
    '<SidebarLayout className="workspace-block ' +
    style +
    '" variant="' +
    (i === 4 ? "floating" : style === "flat" ? "flat" : "inset") +
    '">' +
    extra +
    '<div className="content-row">' +
    aside +
    '<section className="rail">' +
    toolbar +
    grid +
    "</section></div></SidebarLayout>"
  register("sidebar", i, {
    title: sidebarTitles[i - 1],
    parts: [
      "sidebar",
      "button",
      ...(hasSearch ? ["input"] : []),
      ...(i === 12 ? ["calendar"] : []),
      ...(i === 13 ? ["checkbox"] : []),
    ],
    body,
    logic,
    css: sidebarCss(i),
    height: 660,
  })
}
const metricCards = [
  [
    "Total Revenue",
    "$1,250.00",
    "+12.5%",
    "Revenue is up",
    "Compared with last month",
  ],
  [
    "New Customers",
    "1,234",
    "−20%",
    "Fewer new customers",
    "Review acquisition channels",
  ],
  [
    "Active Accounts",
    "45,678",
    "+12.5%",
    "Strong retention",
    "Above the quarterly target",
  ],
  [
    "Growth Rate",
    "4.5%",
    "+4.5%",
    "Steady growth",
    "On track for this quarter",
  ],
].map(([label, value, delta, headline, sub], i) => {
  const trend = svg(i === 1 ? "down" : "up")
  return (
    '<MetricCard><CardContent><div className="metric-label">' +
    label +
    '<Badge variant="outline">' +
    trend +
    delta +
    "</Badge></div><strong>" +
    value +
    '</strong><div className="detail">' +
    headline +
    trend +
    "</div><p>" +
    sub +
    "</p></CardContent></MetricCard>"
  )
})

export const metricExample = metricCards.slice(0, 2).join("")
const metrics =
  '<Grid className="metrics" gap="lg" columns={4} responsive>' +
  metricCards.join("") +
  "</Grid>"
const ranges = ["Last 3 months", "Last 30 days", "Last 7 days"]
const activity =
  '<ChartPanel className="activity"><CardHeader><div><h2>Total Visitors</h2><p data-period="">Last 3 months</p></div><ButtonGroup className="range" aria-label="Visitor period">' +
  ranges
    .map(
      (t, i) =>
        '<Button variant="outline" type="button" aria-pressed="' +
        (i ? "false" : "true") +
        '">' +
        t +
        "</Button>"
    )
    .join("") +
  "</ButtonGroup></CardHeader>" +
  ranges
    .map(
      (t, i) =>
        '<div className="plot" ' +
        (i ? "hidden" : "") +
        '><Chart type="area" label="Visitors" color="currentColor" data={series' +
        i +
        "}/></div>"
    )
    .join("") +
  "</ChartPanel>"
const records = [
  "Executive summary",
  "Table of contents",
  "Project overview",
  "Business objectives",
  "Technical approach",
  "Design language",
  "Delivery timeline",
  "Operating costs",
  "Research findings",
  "Marketing plan",
]
const table =
  '<DataTable data-page-size="5"><header><h2>Documents</h2><Input aria-label="Search documents" type="search" placeholder="Filter documents…"/></header><Table><table><thead><tr>' +
  ["Document", "Type", "Status", "Owner"]
    .map((t) => '<th><Button variant="ghost" size="sm">' + t + "</Button></th>")
    .join("") +
  "</tr></thead><tbody>" +
  records
    .map(
      (name, i) =>
        "<tr><td>" +
        name +
        "</td><td>" +
        ["Narrative", "Planning", "Research"][i % 3] +
        "</td><td>" +
        ["In review", "Done", "Draft"][i % 3] +
        "</td><td>" +
        ["Jamie", "Alex", "Sam"][i % 3] +
        "</td></tr>"
    )
    .join("") +
  '</tbody></table></Table><footer><output/><Button variant="outline" size="sm" data-prev="">Previous</Button><Button variant="outline" size="sm" data-next="">Next</Button></footer></DataTable>'
const dashboardSidebar = sidebar(
  '<Inline gap="sm" className="create"><Button type="button" data-new="" aria-label="Quick Create">' +
    svg("quick") +
    '<span>Quick Create</span></Button><Button variant="outline" size="icon" data-nav="" aria-label="Inbox">' +
    svg("message") +
    "</Button></Inline>" +
    nav(
      links([
        ["dashboard", "Dashboard"],
        ["lifecycle", "Lifecycle"],
        ["analytics", "Analytics"],
        ["projects", "Projects"],
        ["team", "Team"],
      ]) +
        '<SidebarGroup><span className="group-title">Documents</span>' +
        links([
          ["database", "Data Library"],
          ["reports", "Reports"],
          ["word", "Word Assistant"],
        ]) +
        "</SidebarGroup>"
    ),
  'collapsible="icon" data-shell-nav="" aria-label="Application"'
)
const chartSetup = `function visits(count:number,step:number){
return Array.from({length:count},(_,i)=>{
 const date=new Date(2026,5,30-(count-1-i)*step)
 return {label:i%Math.ceil(count/7)===0?date.toLocaleDateString("en-US",{month:"short",day:"numeric"}):"", value:Math.round(230+85*Math.sin(i*1.63)+62*Math.cos(i*3.2)+43*Math.sin(i*5.2)+i*1.5)}
})
}
const series0=visits(90,1),series1=visits(30,1),series2=visits(7,1)`
const chartLogic = ` for(const graph of root.querySelectorAll<SVGSVGElement>(".plot svg")){
 graph.setAttribute("preserveAspectRatio","none")
 const labels=document.createElement("div")
 labels.className="axis"
 graph.querySelectorAll("text").forEach(text=>{if(text.textContent){const tick=document.createElement("span");tick.textContent=text.textContent;labels.append(tick)}})
 graph.after(labels)
 }
 const buttons=root.querySelectorAll<HTMLButtonElement>(".range button")
 const plots=root.querySelectorAll<HTMLElement>(".plot")
 buttons.forEach((button,index)=>button.addEventListener("click",()=>{
 buttons.forEach((other,i)=>{other.setAttribute("aria-pressed",String(index===i));plots[i].hidden=index!==i})
 root.querySelector("[data-period]")!.textContent=button.textContent
 },{signal}))
`
export const chartExample = {
  body: activity,
  setup: chartSetup,
  logic: chartLogic,
}
const dashboard = (title, storageKey = "") => ({
  title,
  parts: [],
  setup: chartSetup,
  height: 840,
  body:
    '<div className="dashboard">' +
    (storageKey ? '<AppShell storageKey="' + storageKey + '">' : "<AppShell>") +
    dashboardSidebar +
    '<DashboardLayout className="rail">' +
    bar(
      "Documents",
      "<small>Acme Inc.</small>",
      sidebarToggle("data-shell-toggle")
    ) +
    '<PageContent className="dashboard-body"><Stack gap="lg">' +
    metrics +
    activity +
    table +
    '</Stack></PageContent></DashboardLayout></AppShell><Dialog title="Create a document"><form><label>Document name<Input name="title" required maxLength={70}/></label><Inline justify="between"><Button variant="outline" data-cancel="">Cancel</Button><Button type="submit">Create</Button></Inline></form></Dialog></div>',
  logic: `
 const aside=root.querySelector<HTMLElement>("[data-shell-nav]")!
 const heading=root.querySelector<HTMLElement>("[data-heading]")!
 function closeSidebar(){if(aside.matches(":popover-open"))aside.hidePopover()}
 aside.querySelector("[data-close]")?.addEventListener("click",closeSidebar,{signal})
 ${chartLogic}
 const modal=root.querySelector("dialog")!
 const form=modal.querySelector("form")!
 const table=root.querySelector("table")!
 root.querySelector("[data-new]")!.addEventListener("click",()=>{closeSidebar();modal.showModal()},{signal})
 root.querySelector("[data-cancel]")!.addEventListener("click",()=>modal.close(),{signal})
 form.addEventListener("submit",event=>{
 event.preventDefault()
 const title=String(new FormData(form).get("title"))
 const row=table.tBodies[0].insertRow(0)
 for(const text of [title,"Document","Draft","You"])row.insertCell().textContent=text
 const search=root.querySelector<HTMLInputElement>("input[type=search]")!
 search.value=""
 search.dispatchEvent(new Event("input",{bubbles:true}))
 heading.textContent=title
 form.reset()
 modal.close()
 table.scrollIntoView({block:"start"})
 },{signal})
 aside.querySelectorAll("button[data-nav]").forEach(b=>b.addEventListener("click",()=>{
 const name=b.getAttribute("aria-label")??""
 aside.querySelector("[aria-current]")?.removeAttribute("aria-current")
 b.setAttribute("aria-current","page")
 heading.textContent=name
 closeSidebar()
 const target=["Analytics","Lifecycle"].includes(name)?".activity":name==="Dashboard"?".metrics":"table"
 root.querySelector(target)?.scrollIntoView({block:"center"})
 },{signal}))
 `,
  css: `
.dashboard{
  width:100%;min-width:0;font:inherit;
 & .ui-sidebar .create{flex-wrap:nowrap}
 & .create button:first-child{background:var(--primary,light-dark(black,white));color:var(--primary-foreground,light-dark(white,black));font-weight:500;flex:1}
 & .ui-sidebar .create button+button{flex:none;width:32px;border:1px solid var(--border,light-dark(#e5e5e5,#ffffff1a));background:var(--background,light-dark(white,#0a0a0a));justify-content:center}
 & .ui-sidebar .create button:first-child{justify-content:flex-start;gap:9px;padding-inline:12px}
 & .ui-sidebar[data-collapsed=true] .create button+button{display:none}
 & .ui-sidebar[data-collapsed=true] .create button:first-child{min-width:0;padding-inline:0}
 & .ui-sidebar[data-collapsed=true] :is(header,footer,[data-nav],.create button:first-child){justify-content:center}
& .ui-sidebar .create .ui-button{height:32px}

}`,
})
register(
  "dashboard",
  1,
  dashboard("Dashboard with a sidebar, visitor chart and data table")
)
Object.assign(blocks, formBlocks)
register(
  "layout",
  1,
  dashboard("App shell with collapsible navigation", "spanui.demo.shell")
)
Object.assign(blocks, layoutBlocks)
export { blocks }
