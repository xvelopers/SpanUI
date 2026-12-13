import { demo, icon, pad } from "./shared.mjs"

const close = icon("X")
const action = (label, kind, svg = close) =>
  '<button type="button" aria-label="' +
  label +
  '" data-' +
  kind +
  '="">' +
  svg +
  "</button>"
const remove = (name) => action("Remove " + name, "remove")
const media = (svg) => '<span data-media="">' + svg + "</span>"
const file = media(icon("FileText"))
const spinner = media('<LoaderCircleIcon data-spinner=""/>')
const check = media(icon("Check"))
const row = (
  name,
  meta,
  thumb = file,
  actions = "",
  attrs = "",
  trigger = "",
  width = "100%"
) =>
  '<Attachment style="width:' +
  width +
  '" ' +
  attrs +
  ">" +
  thumb +
  '<div><strong title="' +
  name +
  '">' +
  name +
  "</strong>" +
  (meta ? "<small>" + meta + "</small>" : "") +
  "</div>" +
  (actions ? '<div data-actions="">' + actions + "</div>" : "") +
  trigger +
  "</Attachment>"
const stack = (body, gap = 12) =>
  '<div style="width:min(100%,24rem);display:grid;gap:' +
  gap +
  'px">' +
  body +
  "</div>"
const group = (html) =>
  '<div className="ui-attachment-group" role="group" aria-label="Attachments" style="width:min(100%,24rem)">' +
  html +
  "</div>"
const dismiss = `
root.querySelectorAll<HTMLButtonElement>("[data-remove]").forEach(button=>button.addEventListener("click",()=>{
 const card=button.closest<HTMLElement>(".ui-attachment")!
 const sibling=card.nextElementSibling??card.previousElementSibling
 card.remove()
 sibling?.querySelector<HTMLButtonElement>("button")?.focus()
 if(!root.querySelector(".ui-attachment")){
  const result=document.createElement("output")
  result.textContent="No attachments"
  root.prepend(result)
 }
},{signal}))
`
const preview = (label) =>
  '<button type="button" data-trigger="" aria-label="' + label + '"></button>'
const photos = [
  ["workspace.png", "PNG · 820 KB", "Workspace", "./workspace.avif"],
  ["desk-reference.jpg", "JPG · 1.1 MB", "Desk", "./desk.avif"],
  ["office-reference.jpg", "JPG · 940 KB", "Office", "./office.avif"],
]
const imageCards = photos
  .map(([name, meta, alt, src]) =>
    row(
      name,
      meta,
      '<img alt="' + alt + '" src="' + src + '"/>',
      remove(name),
      'orientation="vertical"',
      preview("Open " + name),
      "120px"
    )
  )
  .join("")
const dialog = (body) =>
  '<dialog aria-label="Attachment preview" style="' +
  pad +
  ';background:light-dark(white,#171717);color:inherit;max-width:min(26rem,80%);box-sizing:border-box">' +
  body +
  '<form method="dialog" style="margin-top:12px;text-align:right"><Button variant="outline" type="submit">Close</Button></form></dialog>'
const openImage = `
const dialog=root.querySelector("dialog")!
root.querySelectorAll("[data-trigger]").forEach(trigger=>trigger.addEventListener("click",()=>{
 const photo=trigger.closest(".ui-attachment")!.querySelector("img")!
 const image=dialog.querySelector("img")!
 image.src=photo.src
 image.alt=photo.alt
 dialog.showModal()
},{signal}))
`
const states = [
  row(
    "selected-file.pdf",
    "Ready to upload",
    media(icon("Clock")),
    remove("selected-file.pdf"),
    'state="idle"'
  ),
  row(
    "design-system.zip",
    "Uploading · 64%",
    spinner,
    action("Cancel upload", "remove"),
    'state="uploading"'
  ),
  row(
    "market-research.pdf",
    "Processing document",
    file,
    remove("market-research.pdf"),
    'state="processing"'
  ),
  row(
    "financial-model.xlsx",
    "Upload failed. Try again.",
    media(icon("FileWarning")),
    action("Retry upload", "retry", icon("RefreshCw")) +
      remove("financial-model.xlsx"),
    'state="error"'
  ),
  row(
    "uploaded-report.pdf",
    "Uploaded · 1.8 MB",
    check,
    remove("uploaded-report.pdf"),
    'state="done"'
  ),
]
const retry = `
const retry=root.querySelector<HTMLButtonElement>("[data-retry]")!
retry.addEventListener("click",()=>{
 const item=retry.closest<HTMLElement>(".ui-attachment")!
 item.dataset.state="uploading"
 const status=item.querySelector("small")!
 status.setAttribute("aria-live","polite")
 status.textContent="Retrying upload…"
 const media=item.querySelector("[data-media]")!
 media.replaceChildren(root.querySelector("[data-spinner]")?.cloneNode(true)??"…")
 retry.remove()
 const timer=setTimeout(()=>{
   item.dataset.state="done"
   status.textContent="Uploaded"
   media.textContent="✓"
 },1200)
 signal.addEventListener("abort",()=>clearTimeout(timer))
},{signal})
`
const items = [
  ["briefing-notes.pdf", "PDF · 1.4 MB", file],
  [
    "workspace.png",
    "PNG · 820 KB",
    '<img src="./workspace.avif" alt="Workspace"/>',
  ],
  ["customers.csv", "CSV · 18 KB", media(icon("Table2"))],
  ["renderer.tsx", "TSX · 12 KB", media(icon("FileCode"))],
]
const trigger = row(
  "research-summary.pdf",
  "Open preview dialog",
  media(icon("FileSearch")),
  action("Copy link", "copy", icon("Copy")) + remove("research-summary.pdf"),
  'id="research-summary"',
  preview("Preview research-summary.pdf")
)
const triggerEvents = `
const dialog=root.querySelector("dialog")!
root.querySelector("[data-trigger]")!.addEventListener("click",()=>dialog.showModal(),{signal})
root.querySelector("[data-copy]")!.addEventListener("click",async()=>{
 const output=root.querySelector("output")!
 try{
  await navigator.clipboard.writeText(new URL("#research-summary",location.href).href)
  output.value="Link copied"
 }catch{output.value="Could not copy link"}
},{signal})
`
export default {
  attachment: {
    image: demo(
      group(imageCards) +
        dialog('<img alt="" style="max-width:100%;display:block"/>'),
      dismiss + openImage,
      348
    ),
    states: demo(stack(states.join(""), 8), dismiss + retry, 498),
    sizes: demo(
      stack(
        row("Default attachment", "PDF · 2.4 MB") +
          row("Small attachment", "PDF · 2.4 MB", file, "", 'size="sm"') +
          row("Extra small attachment", "", file, "", 'size="xs"')
      ),
      "",
      343
    ),
    group: demo(
      group(
        items
          .map(([name, meta, thumb]) =>
            row(name, meta, thumb, remove(name), "", "", "256px")
          )
          .join("")
      ),
      dismiss,
      242
    ),
    trigger: demo(
      stack(trigger) +
        '<output style="position:absolute;bottom:12px"/>' +
        dialog(
          "<strong>research-summary.pdf</strong><p>Preview of the attached research summary.</p>"
        ),
      dismiss + triggerEvents,
      234
    ),
  },
}
