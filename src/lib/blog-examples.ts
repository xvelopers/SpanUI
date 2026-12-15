const base = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
* { box-sizing: border-box }
:root { color-scheme: light dark }
body {
  margin: 0; padding: 18px; background: light-dark(#fff, #0a0a0a);
  font: 15px/1.5 system-ui, sans-serif; color: light-dark(#24232b, #ededed)
}
button, summary, input { cursor: pointer; font: inherit }
button {
  background: light-dark(#232329, #fafafa); color: light-dark(white,#18181b); border: 0;
  padding: 9px 16px; border-radius: 9px
}
input { accent-color: #5638e6; vertical-align: middle }
output { display: block; font-size: 13px; color: light-dark(#514f5a,#b8b8c2); margin-top: 12px }
</style>`

const checks = `
<style>
dl { margin: 0 }
div { display: flex; justify-content: space-between; gap: 8px; padding: 10px 0 }
div + div { border-top: 1px solid light-dark(#ddd,#333) }
dd { margin: 0; font-weight: 600 }
</style>
<dl></dl>
<script>
const features = [
  ["Container queries", "container-type: inline-size"],
  ["Anchor positioning", "position-area: top"],
  ["Grid lanes", "display: grid-lanes"],
  ["Parent selectors", "selector(:has(*))"]
]
for (const [name, syntax] of features) {
  const row = document.createElement("div")
  const term = document.createElement("dt")
  const result = document.createElement("dd")
  term.textContent = name
  result.textContent = CSS.supports(syntax) ? "Recognized" : "Fallback"
  row.append(term, result)
  document.querySelector("dl").append(row)
}
</script>`

const lanes = `
<style>
.gallery {
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  align-items: start;
}
.packed { display: grid-lanes }
.gallery div {
  padding: 10px; background: #c6ecdc; color: #172d28;
  border-radius: 10px; font-weight: 600;
}
.gallery div:nth-child(even) { background: #dbd3fa }
</style>
<label><input type="checkbox" checked> Use grid lanes</label>
<div class="gallery packed">
  <div style="height:92px">1</div>
  <div style="height:52px">2</div>
  <div style="height:72px">3</div>
  <div style="height:60px">4</div>
  <div style="height:80px">5</div>
  <div style="height:56px">6</div>
</div>
<output></output>
<script>
const control = document.querySelector("input")
const gallery = document.querySelector(".gallery")
control.disabled = !CSS.supports("display: grid-lanes")
function update() {
  gallery.classList.toggle("packed", control.checked)
  document.querySelector("output").value = control.disabled
    ? "Grid lanes unavailable. Showing standard Grid."
    : "Layout: " + getComputedStyle(gallery).display
}
control.addEventListener("change", update)
if (control.disabled) control.checked = false
update()
</script>`

const functions = `
<style>
@function --space(--steps <number>) returns <length> {
  result: calc(var(--unit) * var(--steps));
}
.box {
  --unit: 6px;
  margin-top: 16px;
  padding: calc(var(--unit) * 3);
  background: #dcd5ff; border-radius: 12px;
}
.box.enhanced { padding: --space(3) }
.box div { color: #24232b; background: white; padding: 12px; border-radius: 6px }
</style>
<label>Base unit <input type="range" min="2" max="12" value="6"></label>
<div class="box enhanced"><div>Three spacing units</div></div>
<output></output>
<script>
const box = document.querySelector(".box")
const slider = document.querySelector("input")
const native = getComputedStyle(box).paddingTop === "18px"
box.classList.toggle("enhanced", native)
function update() {
  box.style.setProperty("--unit", slider.value + "px")
  document.querySelector("output").value =
    (native ? "CSS function" : "calc() fallback") +
    " · Padding " + getComputedStyle(box).paddingTop
}
slider.addEventListener("input", update)
update()
</script>`

const anchor = `
<style>
.stage { padding: 64px 0 8px; text-align: center }
.stage.end { text-align: right }
.wrap { position: relative; display: inline-block }
#help { anchor-name: --shipping }
#tip {
  position: absolute;
  bottom: 100%; left: 50%; transform: translateX(-50%);
  padding: 7px 10px; white-space: nowrap; border-radius: 8px;
  background: #ded7ff; color: #24232b; font-size: 14px;
}
.end #tip { left: auto; right: 0; transform: none }
@supports (position-anchor: --shipping) and (position-area: top) {
  .wrap #tip {
    position: fixed; position-anchor: --shipping;
    inset: auto; transform: none;
    position-area: top center;
    position-try-fallbacks: flip-block;
  }
  .end .wrap #tip { position-area: top span-left }
}
</style>
<label><input type="checkbox"> Move to right edge</label>
<div class="stage">
  <div class="wrap">
    <button id="help" aria-describedby="tip">Shipping</button>
    <div role="tooltip" id="tip" hidden>Ships in two business days</div>
  </div>
</div>
<output></output>
<script>
const wrap = document.querySelector(".wrap")
const trigger = document.querySelector("#help")
const hint = document.querySelector("#tip")
function show() { hint.hidden = false }
function hide() { hint.hidden = true }
wrap.onpointerenter = trigger.onfocus = trigger.onclick = show
wrap.onpointerleave = () => {
  if (document.activeElement !== trigger) hide()
}
trigger.onblur = () => { if (!wrap.matches(":hover")) hide() }
document.addEventListener("keydown", event => {
  if (event.key === "Escape") hide()
})
document.querySelector("input").onchange = event => {
  document.querySelector(".stage").classList.toggle("end", event.target.checked)
}
document.querySelector("output").value =
  CSS.supports("(position-anchor: --shipping) and (position-area: top)")
    ? "Using anchor positioning" : "Using absolute positioning"
</script>`

const dashboard = `
<style>
.report { container-type: inline-size; margin: 14px auto 0 }
.metrics { display: grid; gap: 8px }
.metrics div {
  padding: 10px 14px; border-radius: 12px;
  background: #e6e1ff; color: #322679;
}
strong { display: block; font-size: 22px }
@container (min-width: 28rem) {
  .metrics { grid-template-columns: repeat(3, minmax(0, 1fr)) }
}
</style>
<label>Report width <input type="range" min="55" max="100" value="100"></label>
<section class="report" aria-label="Studio activity">
  <div class="metrics">
    <div>Projects <strong>12</strong></div>
    <div>In review <strong>4</strong></div>
    <div>Delivered <strong>8</strong></div>
  </div>
</section>
<output></output>
<script>
const report = document.querySelector(".report")
const slider = document.querySelector("input")
slider.oninput = () => { report.style.width = slider.value + "%" }
new ResizeObserver(() => {
  document.querySelector("output").value = report.clientWidth +
    "px available · " + (CSS.supports("container-type: inline-size")
      ? "Container queries enabled" : "Single-column fallback")
}).observe(report)
</script>`

const modern = `
<style>
.card {
  padding: 16px; max-inline-size: 360px; margin: 24px auto;
  border: 2px solid #ccc; border-radius: 14px;
}
.card:has(:checked) {
  border-color: #5638e6;
  background: color-mix(in srgb, #5638e6 12%, Canvas);
}
input:focus-visible { outline: 2px solid #5638e6; outline-offset: 3px }
</style>
<div class="card">
  <label><input type="checkbox"> Weekly project summary</label>
</div>
<output></output>
<script>
document.querySelector("output").value = CSS.supports("selector(:has(*))")
  ? "Parent selector enabled" : "Standard checkbox fallback"
</script>`

const toggle = `
<style>
button[aria-pressed=true] { background: #5334d5 }
</style>
<button type="button" aria-pressed="false">Pin project</button>
<output>Unpinned</output>
<script>
const button = document.querySelector("button")
button.onclick = () => {
  const pinned = button.getAttribute("aria-pressed") !== "true"
  button.setAttribute("aria-pressed", String(pinned))
  document.querySelector("output").value = pinned ? "Pinned" : "Unpinned"
}
</script>`

const native = `
<style>
details { margin-bottom: 20px }
dialog { border: none; border-radius: 12px; max-width: 90% }
dialog::backdrop { background: #17142466 }
h2 { margin: 0; font-size: 18px }
</style>
<details>
  <summary>Who can see this project?</summary>
  Only people invited to the workspace.
</details>
<button id="open" type="button">View invitation</button>
<dialog aria-labelledby="heading">
  <form method="dialog">
    <h2 id="heading">Project invitation</h2>
    <p>Access expires after seven days.</p>
    <button>Close</button>
  </form>
</dialog>
<output></output>
<script>
const dialog = document.querySelector("dialog")
const openButton = document.querySelector("#open")
if (typeof dialog.showModal === "function") {
  openButton.onclick = () => dialog.showModal()
  document.querySelector("output").value = "Native modal supported"
} else {
  openButton.hidden = true
  dialog.setAttribute("open", "")
  document.querySelector("output").value = "Showing invitation inline"
}
</script>`

function demo(title: string, example: string, height: number) {
  const code =
    base.replace("<style>", "<title>" + title + "</title>\n<style>") +
    example +
    "\n</html>"
  return { code, title, height }
}

export const demos = {
  future: demo("Check CSS syntax in this browser", checks, 240),
  lanes: demo("Compare Grid and grid lanes", lanes, 310),
  functions: demo("CSS custom function spacing calculator", functions, 245),
  anchor: demo("Move and focus a shipping tooltip", anchor, 212),
  dashboard: demo("Resize a dashboard report", dashboard, 370),
  modern: demo("Style a setting with a parent selector", modern, 180),
  frameworks: demo("Pin a project with a toggle button", toggle, 122),
  native: demo("Try a disclosure and a modal dialog", native, 230),
} as const
