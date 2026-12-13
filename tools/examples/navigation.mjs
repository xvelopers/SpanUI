import {
  border,
  button,
  demo,
  field,
  flex,
  icon,
  input,
  menu,
  pad,
  peoplePicker,
  repeat,
  row,
} from "./shared.mjs"

const crumbs = (middle, attrs = "") =>
  "<Breadcrumb " +
  attrs +
  '><ol><li><a href="#home">Home</a></li><li>' +
  middle +
  '</li><li><span aria-current="page">Settings</span></li></ol></Breadcrumb>'
const pages = (labels) =>
  "<Pagination>" +
  labels
    .map(
      ([label, n]) =>
        '<a href="?page=' +
        n +
        '" aria-label="Page ' +
        n +
        '" ' +
        (n === 2 ? 'aria-current="page"' : "") +
        ">" +
        label +
        "</a>"
    )
    .join("") +
  "</Pagination>"
const opt = (t) => '<div role="option">' + t + "</div>"
const list = (items) => items.map(opt).join("")
const frameworks = list(["Next.js", "SvelteKit", "Nuxt", "Remix", "Astro"])
const shortcuts = list([
  "Search <Kbd>⌘ K</Kbd>",
  "Save <Kbd>⌘ S</Kbd>",
  "Preferences <Kbd>⌘ ,</Kbd>",
])
const grouped =
  "<strong>Projects</strong>" +
  list(["Website", "Application"]) +
  "<hr/><strong>Settings</strong>" +
  list(["Profile", "Billing"])
const search = (popup, items, attrs = "", before = "", after = "") => {
  const name = popup ? "Combobox" : "Command"
  return (
    "<" +
    name +
    ">" +
    before +
    '<input autoComplete="off" role="combobox" aria-label="Search" placeholder="Search…" ' +
    attrs +
    '/><div role="listbox" aria-label="Options" ' +
    (popup ? 'popover="auto"' : "") +
    ">" +
    items +
    '<div data-empty="" hidden>No results found.</div></div>' +
    after +
    "</" +
    name +
    ">"
  )
}
const combo = (...args) => search(true, ...args)
const cmd = (list, logic = "") => demo(search(false, list), logic, 340)
const highlight =
  'const field=root.querySelector("input")!;field.focus();field.dispatchEvent(new Event("input",{bubbles:true}))'
const clear =
  'root.querySelector("button")!.addEventListener("click",()=>{const field=root.querySelector("input")!;field.value="";field.dispatchEvent(new Event("input",{bubbles:true}));field.focus()},{signal})'
const track = (size = 100, gap = 16) =>
  '<Carousel aria-label="Slides" style="width:min(100%,22rem)"><Button variant="outline" type="button" data-prev="" aria-label="Previous">‹</Button><div data-track="" style="gap:' +
  gap +
  'px">' +
  repeat(
    6,
    (i) =>
      '<div style="flex-basis:' +
      size +
      "%;height:130px;display:grid;place-items:center;" +
      pad +
      ';font-size:28px">' +
      (i + 1) +
      "</div>"
  ) +
  '</div><Button variant="outline" type="button" data-next="" aria-label="Next">›</Button></Carousel>'
const base = track()
export default {
  breadcrumb: {
    basic: crumbs("Account"),
    separator: demo(
      crumbs("Library"),
      'const css=document.createElement("style");css.textContent=".ui-breadcrumb li+li:before{content: \'/\';border:0;transform:none;width:auto;height:auto}";root.append(css);signal.addEventListener("abort",()=>css.remove())'
    ),
    dropdown: crumbs(
      menu("Projects", '<a href="#alpha">Alpha</a><a href="#beta">Beta</a>')
    ),
    ellipsis: crumbs('<span aria-label="More pages">…</span>'),
    link: crumbs('<a href="#components">Components</a>'),
  },
  pagination: {
    simple: pages([
      ["Previous", 1],
      ["2", 2],
      ["Next", 3],
    ]),
    "icons-only": pages([
      ["«", 1],
      ["‹", 2],
      ["›", 3],
      ["»", 4],
    ]),
  },
  command: {
    basic: cmd(list(["Calendar", "Search", "Settings"])),
    shortcuts: cmd(shortcuts),
    groups: cmd(grouped),
    scrollable: cmd(repeat(24, (i) => opt("Project " + (i + 1)))),
    dialog: demo(
      button("Open command menu") +
        '<dialog style="' +
        pad +
        '">' +
        search(false, shortcuts) +
        '<form method="dialog"><Button variant="outline" type="submit">Close</Button></form></dialog>',
      'root.querySelector("button")!.addEventListener("click",()=>root.querySelector("dialog")!.showModal(),{signal})',
      380
    ),
  },
  combobox: {
    basic: demo(combo(frameworks), "", 400),
    multiple: {
      parts: ["multi-select"],
      setup:
        'const items = ["Next.js","SvelteKit","Nuxt","Remix","Astro"].map(label => ({value: label, label}))',
      body: '<MultiSelect items={items} label="Frameworks" placeholder="Find frameworks…" />',
      height: 430,
    },
    clear: demo(
      row(combo(frameworks, 'defaultValue="Next.js"'), button("Clear")),
      clear,
      420
    ),
    groups: demo(
      combo(
        '<div role="group" aria-label="Projects" data-group="Projects"><small>Projects</small>' +
          list(["Website", "Application"]) +
          '</div><div role="group" aria-label="Settings" data-group="Settings"><small>Settings</small>' +
          list(["Profile", "Billing"]) +
          "</div>"
      ),
      "",
      456
    ),
    custom: peoplePicker(false),
    invalid: combo(frameworks, 'aria-invalid="true"'),
    disabled: combo(frameworks, "disabled"),
    "auto-highlight": demo(
      combo(frameworks, 'defaultValue="Nu"'),
      highlight,
      350
    ),
    popup: demo(
      combo(frameworks).replace(
        'role="listbox"',
        'role="listbox" style="max-height:104px"'
      ),
      "",
      340
    ),
    "input-group": demo(
      combo(
        frameworks,
        "",
        '<span data-prefix="" aria-hidden="true">' + icon("Search") + "</span>"
      ),
      "",
      400
    ),
  },
  carousel: {
    multiple: track(30, 8),
    size: track(45, 12),
    spacing: track(70, 28),
    orientation: demo(
      base
        .replace(
          'style="width:min(100%,22rem)"',
          'style="width:12rem;grid-template-columns:1fr;justify-items:center"'
        )
        .replace(
          "gap:16px",
          "gap:16px;flex-direction:column;scroll-snap-type:y mandatory;overflow-y:auto;height:150px;width:100%"
        ),
      'const track=root.querySelector<HTMLElement>("[data-track]")!;const [prev,next]=Array.from(root.querySelectorAll("button"));function sync(){prev.disabled=track.scrollTop===0;next.disabled=track.scrollTop>=track.scrollHeight-track.clientHeight-1}root.addEventListener("click",e=>{if(e.target===prev||e.target===next){e.stopPropagation();track.scrollBy({top:e.target===next?166:-166,behavior:"smooth"})}},{capture:true,signal});track.addEventListener("scroll",sync,{signal});sync()',
      330
    ),
    api: demo(
      base + "<output>Slide 1 of 6</output>",
      'const track=root.querySelector<HTMLElement>("[data-track]")!;track.addEventListener("scroll",()=>{root.querySelector("output")!.value="Slide "+(1+Math.round(track.scrollLeft/(track.clientWidth+16)))+" of 6"},{signal})'
    ),
    plugin: demo(
      base + button("Pause"),
      'const track=root.querySelector<HTMLElement>("[data-track]")!;const pause=root.querySelector<HTMLButtonElement>(":scope > button")!;pause.addEventListener("click",()=>pause.textContent=pause.textContent==="Pause"?"Play":"Pause",{signal});const timer=setInterval(()=>{if(pause.textContent==="Pause"&&!matchMedia("(prefers-reduced-motion: reduce)").matches)track.scrollTo({left:track.scrollLeft+track.clientWidth>=track.scrollWidth-1?0:track.scrollLeft+track.clientWidth+16,behavior:"smooth"})},2200);signal.addEventListener("abort",()=>clearInterval(timer))',
      270
    ),
  },
}
