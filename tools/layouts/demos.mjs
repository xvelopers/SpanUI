import { blockIconPath, icon } from "../examples/shared.mjs"
import { field, validationImport } from "../forms.mjs"
const iconNames = {
  discussion: "MessageSquare",
  brand: "Layers",
  panel: "PanelLeft",
  folder: "Folder",
  file: "FileText",
  team: "Users",
  tasks: "ListChecks",
  clock: "Clock",
  reset: "RotateCcw",
  arrow: "ChevronRight",
}
const svg = (name) => icon(iconNames[name])
const symbol = (name) => blockIconPath(iconNames[name])
const base = `
.studio{min-width:0;width:100%;--subtle:var(--muted-foreground,light-dark(#737373,#aaa));--rule:var(--border,light-dark(#e5e5e5,#ffffff20))}
.studio :is(small:not([data-block-count]),.dim,output){font-size:13px;color:var(--subtle)}
.studio .end{margin-inline-start:auto}
.studio .todo{display:flex;align-items:center;gap:10px;cursor:pointer}
.studio .todo:has(:checked){text-decoration:line-through;color:var(--subtle)}
.studio .doc{padding-block:12px;border-bottom:1px solid var(--rule)}
`
const recordStyles =
  base +
  `
.studio :is(h1,h2,p){margin:0}
.studio h1{font-size:24px;letter-spacing:-.7px}
.studio h2{font-size:16px;font-weight:600}
.studio :is([data-project],[data-open-detail]){justify-content:flex-start}
.studio [data-project][aria-current=true]{background:var(--pl-tint)}
.studio [data-main] .ui-textarea{min-height:96px}
`
const projectStyles =
  base +
  `
.studio .pl-unit .ui-textarea{resize:vertical;min-height:88px}
.studio .pl-unit .ui-input{width:100%}
.studio{--sidebar-active-weight:550}
.studio .crumb span{color:var(--subtle);border-inline-start:1px solid var(--rule);padding-inline-start:14px}
@media(max-width:600px){.studio .crumb span,.studio .crumb svg{display:none}}
`
const people = [
  ["Alex Morgan", "Design", "AM"],
  ["Sam Chen", "Engineering", "SC"],
  ["Jules Roux", "Product", "JR"],
]
const team =
  "<Stack>" +
  people
    .map(
      ([name, role, abbr]) =>
        '<Inline><Avatar alt="' +
        name +
        '" fallback="' +
        abbr +
        '"/>' +
        name +
        '<small className="end">' +
        role +
        "</small></Inline>"
    )
    .join("") +
  "</Stack>"
const tasks =
  "<Stack>" +
  ["Review landing page copy", "Check mobile layout", "Send release notes"]
    .map((label) => '<label className="todo"><Checkbox/>' + label + "</label>")
    .join("") +
  "</Stack>"
const files =
  "<div>" +
  ["Design brief.pdf", "Launch timeline.pdf"]
    .map(
      (item, i) =>
        '<Inline className="doc">' +
        svg("file") +
        item +
        '<small className="end">' +
        (i ? "184 KB" : "2.4 MB") +
        "</small></Inline>"
    )
    .join("") +
  "</div>"
const shell = (
  body
) => `<SidebarProvider storageKey="spanui.demo.project" style="--sidebar-width:15rem"><AppShell>
 <Sidebar data-shell-nav="" aria-label="Studio"><SidebarHeader><div className="docbrand"><i>${svg("brand")}</i><span>Northwind Studio</span></div><SidebarClose/></SidebarHeader>
 <SidebarContent aria-label="Workspace"><SidebarMenu>${[
   ["overview", "folder", "Project"],
   ["tasks", "tasks", "Tasks"],
   ["team", "team", "Team"],
   ["files", "file", "Files"],
 ]
   .map(
     ([id, path, label]) =>
       '<SidebarMenuButton aria-label="' +
       label +
       '" data-view="' +
       id +
       '">' +
       svg(path) +
       "<span>" +
       label +
       "</span></SidebarMenuButton>"
   )
   .join("")}</SidebarMenu></SidebarContent>
 <SidebarFooter><Avatar alt="Alex Morgan" fallback="AM"/><span>Alex Morgan</span></SidebarFooter>
 <SidebarRail aria-label="Toggle navigation rail"/></Sidebar>
 <header><SidebarTrigger data-shell-toggle="" aria-label="Toggle navigation">${svg("panel")}</SidebarTrigger>
 <Inline className="crumb"><span>Projects</span>${svg("arrow")}Website launch</Inline>
 <Button className="end" variant="outline" size="sm" data-reset-layout="">${svg("reset")} Reset layout</Button>
 </header>
 <SidebarInset><main>${body}</main></SidebarInset></AppShell></SidebarProvider>`
const navLogic = `const select=(id:string)=>{
 root.querySelectorAll<HTMLElement>("[data-view]").forEach(b=>b.setAttribute("aria-current",b.dataset.view===id?"page":"false"))
}
select("overview")
root.addEventListener("click",event=>{
 const el=event.target as Element
 const id=el.closest<HTMLElement>("[data-view]")?.dataset.view
 const page=root.querySelector(".pl-page")
 if(id){select(id);page?.dispatchEvent(new CustomEvent("reveal-block",{detail:id}))}
 if(el.closest("[data-reset-layout]")){page?.dispatchEvent(new Event("reset-layout"));select("overview")}
},{signal})`
const detail = `<SplitLayout storageKey="spanui.demo.records">
 <aside data-list=""><Stack><Inline><h2>Projects</h2><Button variant="ghost" size="sm" data-list-close="" className="end">Close</Button></Inline>
 ${["Website launch", "Brand refresh", "Product photos"].map((n, i) => '<Button variant="outline" data-project="' + i + '">' + n + "</Button>").join("")}</Stack></aside>
 <PageContent data-main=""><Stack><Inline><Button variant="outline" size="sm" data-list-toggle="">${svg("panel")} Projects</Button><Badge variant="secondary" className="end">In progress</Badge></Inline>
 <h1 data-project-title="">Website launch</h1><p className="dim" data-summary="">Prepare the new studio website for launch.</p><Separator/>
 <h2>Milestones</h2><div data-checklist="">${tasks}</div>
 <h2>Notes</h2><Textarea aria-label="Project notes" placeholder="Add a note…"/>
 <Inline><Button data-open-detail="team" variant="outline">View team</Button></Inline></Stack></PageContent>
 <aside data-panel="" aria-label="Details">
 <div><Card><CardHeader><CardTitle>Project details</CardTitle></CardHeader><CardContent><Stack>
 <Inline><span className="dim">Owner</span><strong className="end">Alex Morgan</strong></Inline>
 <Inline><span className="dim">Priority</span><Badge variant="outline" className="end">High</Badge></Inline><Separator/>
 <Button variant="ghost" data-open-detail="team">${svg("team")} Team <ChevronRightIcon className="end"/></Button>
 <Button variant="ghost" data-open-detail="files">${svg("folder")} Files <ChevronRightIcon className="end"/></Button></Stack></CardContent></Card></div>
 <div data-detail="team" hidden><Stack><div><Button size="sm" variant="ghost" data-back="">← Back</Button></div><h2>Project team</h2>${team}<Button variant="outline" data-open-detail="files">View files</Button></Stack></div>
 <div data-detail="files" hidden><Stack><div><Button size="sm" variant="ghost" data-back="">← Back</Button></div><h2>Files</h2>${files}</Stack></div>
 </aside>
 </SplitLayout>`
const recordLogic = `const notes=root.querySelector("textarea")!
const checks=Array.from(root.querySelectorAll<HTMLInputElement>("[data-checklist] input"))
const records=["Prepare the new studio website for launch.","Update the brand guidelines and visual identity.","Organize the next collection shoot."].map(summary=>({summary,note:"",tasks:checks.map(()=>false)}))
let selected=0
const projects=root.querySelectorAll<HTMLButtonElement>("[data-project]")
projects[selected].setAttribute("aria-current","true")
for(const button of projects){
 button.addEventListener("click",()=>{
 records[selected].note=notes.value
 records[selected].tasks=checks.map(el=>el.checked)
 projects[selected].removeAttribute("aria-current")
 selected=Number(button.dataset.project)
 button.setAttribute("aria-current","true")
 const record=records[selected]
 root.querySelector("[data-project-title]")!.textContent=button.textContent
 root.querySelector("[data-summary]")!.textContent=record.summary
 notes.value=record.note
 checks.forEach((el,i)=>{if(el.checked!==record.tasks[i])el.click()})
 const list=button.closest<HTMLElement>("[data-list]")!
 if(list.matches(":popover-open"))list.hidePopover()
 },{signal})
}`
function project(vue) {
  const fields =
    field(
      "project",
      "Project name",
      'required minLength={2} placeholder="Website launch"'
    ) +
    field(
      "summary",
      "Summary",
      'rows={3} placeholder="What are we building?"',
      "",
      "Textarea"
    )
  const content = `<form ${vue ? ':ref="form.ref"' : "ref={form.ref}"}><BlockPage storageKey="spanui.demo.board">
 <Block id="overview" iconPath="${symbol("folder")}" title="Project details"><Stack>${
   vue
     ? fields
         .replace(
           'name="project"',
           'name="project" v-model="form.values.project"'
         )
         .replace(
           'name="summary"',
           'name="summary" v-model="form.values.summary"'
         )
         .replaceAll("aria-describedby={", ":aria-describedby={")
         .replaceAll(/:aria-describedby=\{([^}]+)\}/g, ':aria-describedby="$1"')
         .replaceAll("minLength=", "minlength=")
     : fields
 }
 <Inline><Button type="submit" size="sm">Validate project</Button><output role="status"></output></Inline></Stack></Block>
 <Block id="notes" iconPath="${symbol("file")}" rank={1} title="Notes"><Textarea aria-label="Notes" name="notes" placeholder="Add a project note…" rows={3}/></Block>
 <Block id="team" iconPath="${symbol("team")}" placement="side" title="Team" count={3}>${team}</Block>
 <Block id="tasks" iconPath="${symbol("tasks")}" placement="side" rank={1} title="Tasks" count={3}>${tasks}</Block>
 <Block id="files" iconPath="${symbol("folder")}" placement="links" title="Files" count={2}>${files}</Block>
 <Block id="discussion" iconPath="${symbol("discussion")}" placement="links" title="Discussion" lazy><Textarea name="comment" aria-label="Comment" placeholder="Add a comment…"/></Block>
 <Block id="activity" iconPath="${symbol("clock")}" placement="links" title="Activity"><Inline>${svg("clock")} Alex created this project.</Inline></Block>
 </BlockPage></form>`
  return shell(content)
}
const formSetup =
  'const form=useForm({mode:"blur",initialValues:{project:"Website launch",summary:"Launch the new Northwind Studio site."},success:"Project validated."})\n'
const example = (title, body, logic, extra = {}) => ({
  title,
  body: '<div className="studio">' + body + "</div>",
  logic,
  css: recordStyles,
  parts: [],
  height: 695,
  ...extra,
})
export const layoutBlocks = {
  "layout-02": example(
    "Split layout with a record list and nested details",
    detail,
    recordLogic
  ),
  "layout-03": example(
    "Project workspace with movable sections",
    project(false),
    navLogic,
    {
      css: projectStyles,
      vue: '<div className="studio">' + project(true) + "</div>",
      setup: validationImport,
      reactSetup: "const uid=React.useId()\n" + formSetup,
      vueSetup:
        validationImport +
        'import {useId} from "vue"\nconst uid=useId()\n' +
        formSetup,
    }
  ),
}
