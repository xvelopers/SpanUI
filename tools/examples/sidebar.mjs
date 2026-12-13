import {
  avatar,
  border,
  button,
  demo,
  hint,
  icon,
  input,
  menu,
  pad,
  tag,
} from "./shared.mjs"

const links =
  '<nav><a href="#inbox" aria-label="Inbox" aria-current="page">✉ <span>Inbox</span></a><a href="#favorites" aria-label="Favorites">☆ <span>Favorites</span></a></nav>'
const header =
  '<header><button type="button" aria-label="Toggle sidebar" data-trigger="">☰</button><span>Workspace</span></header>'
const nav = (content) => "<Sidebar>" + content + "</Sidebar>"
function collapseDemo(mode) {
  const id = "workspace-" + mode
  const toggle =
    mode === "none"
      ? ""
      : '<Button size="icon-sm" variant="ghost" data-sidebar-trigger="" aria-label="Toggle sidebar" aria-controls="' +
        id +
        '">' +
        icon("PanelLeft") +
        "</Button>"
  return (
    '<div style="width:100%;display:flex;align-items:start;gap:8px"><Sidebar id="' +
    id +
    '" collapsible="' +
    mode +
    '" aria-label="Workspace"><nav>' +
    [
      ["Inbox", "Inbox"],
      ["Favorites", "Star"],
      ["Settings", "Settings"],
    ]
      .map(
        ([label, glyph]) =>
          '<a href="#' +
          label.toLowerCase() +
          '" aria-label="' +
          label +
          '">' +
          icon(glyph) +
          "<span>" +
          label +
          "</span></a>"
      )
      .join("") +
    "</nav></Sidebar>" +
    toggle +
    "</div>"
  )
}
const folder =
  '<summary style="cursor:pointer">Projects</summary><nav style="padding-inline-start:18px"><a href="#alpha">Alpha</a><a href="#beta">Beta</a></nav>'
const create =
  'const nav=root.querySelector("nav")!;root.querySelector("button")!.addEventListener("click",()=>{const link=document.createElement("a");link.textContent="Project "+(nav.children.length+1);link.href="#project-"+nav.children.length;nav.append(link)},{signal})'
export default {
  direction: {
    rtl:
      '<Direction dir="rtl" lang="ar"><article style="' +
      pad +
      '"><strong>حساب جديد</strong><p>أدخل اسمك للمتابعة</p>' +
      input("الاسم") +
      "</article></Direction>",
    toggle: demo(
      '<Direction dir="ltr" style="width:min(100%,20rem);' +
        pad +
        '"><p>Welcome · مرحباً</p>' +
        button("Switch direction") +
        "</Direction>",
      'const box=root.querySelector<HTMLElement>("[dir]")!;root.querySelector("button")!.addEventListener("click",()=>{box.dir=box.dir==="ltr"?"rtl":"ltr"},{signal})'
    ),
  },
  sidebar: {
    "collapse-to-icons": collapseDemo("icon"),
    offcanvas: collapseDemo("offcanvas"),
    "fixed-sidebar": collapseDemo("none"),
    controlled: demo(
      nav(header + links) + "<output/>",
      'const toggle=root.querySelector("button")!;const update=()=>{root.querySelector("output")!.value=toggle.getAttribute("aria-expanded")==="true"?"Expanded":"Collapsed"};update();toggle.addEventListener("click",update,{signal})',
      300
    ),
    header: nav("<header>" + avatar("AC") + " Acme Inc.</header>" + links),
    footer: nav(links + "<footer>" + avatar("JD") + " Jane Doe</footer>"),
    group: nav(
      hint("Personal") +
        links +
        hint("Team") +
        '<nav><a href="#team">Team files</a></nav>'
    ),
    "group-action": demo(
      nav(
        "<header>Projects" +
          button(icon(), 'aria-label="Create project"') +
          '</header><nav><a href="#design">Design system</a></nav>'
      ),
      create,
      300
    ),
    "group-collapsible": nav("<details open>" + folder + "</details>"),
    menu: nav(links),
    "menu-action": demo(
      nav(
        '<nav><a href="#overview">Overview</a></nav>' + button("New project")
      ),
      create,
      300
    ),
    "menu-badge": nav(
      links.replace("Inbox</span>", "Inbox</span>" + tag("12"))
    ),
    "menu-sub": nav(
      '<nav><a href="#docs">Docs</a><nav style="margin-inline-start:20px;border-inline-start:' +
        border +
        '"><a href="#start">Getting started</a><a href="#api">API reference</a></nav></nav>'
    ),
    "menu-collapsible": nav(links + "<details>" + folder + "</details>"),
    rsc: {
      ...demo(
        nav(
          '<nav>{projects.map(project=><a key={project} href={"#"+project}>{project}</a>)}</nav>'
        ),
        "",
        240,
        'const projects=["Design","Engineering","Marketing"]'
      ),
      vue: nav(
        '<nav><a v-for="project in projects" :key="project" :href="\'#\'+project">{{project}}</a></nav>'
      ),
    },
    rtl:
      '<div dir="rtl" lang="ar">' +
      nav(
        header.replace("Workspace", "مساحة العمل") +
          links
            .replace("Inbox</span>", "الوارد</span>")
            .replace("Favorites</span>", "المفضلة</span>")
      ) +
      "</div>",
  },
}
