import { registry } from "../icons.mjs"
// Shared by the build only. The renderer resolves these local components.
export const border = "1px solid light-dark(#e5e5e5,#ffffff26)"
export const muted = "light-dark(#737373,#a1a1a1)"
export const surface = "light-dark(#f5f5f5,#262626)"
export const pad = "padding:12px;border-radius:10px;border:" + border
export const field = "display:grid;gap:8px;width:min(100%,20rem)"
export const flex = "display:flex;align-items:center;flex-wrap:wrap;gap:8px"
export const row = (...items) =>
  '<div style="' +
  flex +
  ';justify-content:center">' +
  items.join("") +
  "</div>"
export const col = (...items) =>
  '<div style="' + field + ';gap:14px">' + items.join("") + "</div>"
export const button = (text, extra = "") =>
  '<Button variant="outline" type="button" ' + extra + ">" + text + "</Button>"
export const input = (placeholder, attrs = "") =>
  '<Input placeholder="' +
  placeholder +
  '" aria-label="' +
  placeholder +
  '" ' +
  attrs +
  "/>"
export const hint = (text) =>
  '<small style="color:' + muted + ';font-size:13px">' + text + "</small>"
export const tag = (text) => '<Badge variant="secondary">' + text + "</Badge>"
export function icon(name = "Plus") {
  if (!Object.hasOwn(registry, name + "Icon"))
    throw Error("Unknown icon " + name)
  return "<" + name + "Icon/>"
}
export const brandMark = (path) =>
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  path +
  '"/></svg>'
export const check = icon("Check")
export const spin = "<Spinner/>"
export const photo =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#809eb8"/><stop offset="1" stop-color="#ffdcc0"/></linearGradient></defs><path fill="url(#sky)" d="M0 0H480V300H0z"/><circle cx="340" cy="94" r="44" fill="#ffefdb"/><path fill="#667d85" d="M0 235 156 78 237 180 305 116 480 233V300H0z"/><path fill="#314c52" d="M0 165 166 248 390 137 480 175V300H0z"/><path fill="#1e3036" d="M0 192 306 263 480 215V300H0z"/></svg>'
  )
export const landscape =
  '<img style="display:block;width:100%;height:100%;object-fit:cover" alt="Mountains at sunset" src="' +
  photo +
  '"/>'
export const avatar = (name = "JD") =>
  '<Avatar alt="' + name + '" fallback="' + name + '"/>'
export const repeat = (n, f) =>
  Array.from({ length: n }, (_, i) => f(i)).join("")
export const demo = (body, logic = "", height = 240, setup = "") => ({
  body,
  logic,
  height,
  setup,
})
export const formLogic =
  'root.querySelector("form")!.addEventListener("submit",event=>{event.preventDefault();root.querySelector("output")!.textContent="Submitted"},{signal})'
export const feedback = (label = "Selected") =>
  'root.addEventListener("click",event=>{const target=(event.target as Element).closest("button");if(target)root.querySelector("output")!.textContent=' +
  JSON.stringify(label + " ") +
  "+target.textContent},{signal})"
export const menu = (text, content) =>
  '<details style="position:relative"><summary style="cursor:pointer">' +
  text +
  '</summary><div style="position:absolute;z-index:2;inset-inline-end:0;top:100%;min-width:110px;display:grid;gap:6px;background:light-dark(white,#171717);' +
  pad +
  '">' +
  content +
  "</div></details>"

// Block accepts a single SVG path. Flatten the demo icons at build time.
export function blockIconPath(name) {
  return registry[name + "Icon"].nodes
    .map(([tag, a]) => {
      if (tag === "path") return a.d.startsWith("m") ? "M0 0" + a.d : a.d
      if (tag === "polyline") return "M" + a.points
      if (tag === "circle") {
        const { cx, cy, r } = a
        const arc = "a" + r + " " + r + " 0 1 0 "
        return (
          "M" + (cx - r) + " " + cy + arc + 2 * r + " 0" + arc + -2 * r + " 0Z"
        )
      }
      throw Error("Unsupported Block icon " + name)
    })
    .join(" ")
}

export function peoplePicker(multiple) {
  const component = multiple ? "MultiSelect" : "Combobox"
  const option =
    '<span className="person-option"><span aria-hidden="true">{item.initials}</span><span>{item.label}<small>{item.team}</small></span></span>'
  const chip =
    '<span className="person-chip"><i aria-hidden="true"/>{item.label}</span>'
  const template = (markup) =>
    markup.replaceAll(/{item\.(\w+)}/g, "{{ item.$1 }}")
  const props =
    ' label="Team members" placeholder="Find a teammate…" style="width:min(100%,20rem)"'
  return {
    setup: `const people = [
      {value:"alex", label:"Alex Morgan", initials:"AM", team:"Design", keywords:"ux"},
      {value:"jamie", label:"Jamie Lee", initials:"JL", team:"Engineering", keywords:"frontend"},
      {value:"sam", label:"Sam Rivera", initials:"SR", team:"Marketing", keywords:"growth"}
    ]`,
    client: true,
    body:
      "<" +
      component +
      props +
      ' items={people} empty="No teammates found." renderOption={item => ' +
      option +
      "}" +
      (multiple
        ? " renderChip={item => " + chip + '} defaultValue={["alex"]}'
        : "") +
      "/>",
    vue:
      "<" +
      component +
      props +
      ' :items="people"' +
      (multiple ? " :model-value=\"['alex']\"" : "") +
      '><template #option="{ item }">' +
      template(option) +
      "</template>" +
      (multiple
        ? '<template #chip="{ item }">' + template(chip) + "</template>"
        : "") +
      "<template #empty>No teammates found.</template></" +
      component +
      ">",
    css:
      `.person-option {display:flex;align-items:center;gap:10px;line-height:18px}
      .person-option > span:first-child {display:grid;place-items:center;flex:none;width:32px;height:32px;border-radius:50%;font-size:12px;font-weight:500;color:light-dark(#4338ca,#c7d2fe);background:light-dark(#e0e7ff,#312e81)}
      .person-option small {display:block;padding:0;font-size:12px;font-weight:400;color:var(--muted-foreground,light-dark(#737373,#a1a1a1))}` +
      (multiple
        ? `.person-chip i {display:inline-block;width:7px;height:7px;background:light-dark(#4f46e5,#a5b4fc);border-radius:50%;margin-inline-end:6px}`
        : ""),
    height: 400,
  }
}
