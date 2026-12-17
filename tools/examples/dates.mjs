import { button, demo, hint, input, row } from "./shared.mjs"

function cal(attrs = "", date = "2026-06-15") {
  return (
    "<Calendar " +
    attrs +
    '><input type="hidden" name="date" defaultValue="' +
    date +
    '"/><div data-calendar="" role="group" aria-label="Choose a date"/></Calendar>'
  )
}
function picker(text = "Choose date", value = "") {
  return (
    '<DatePicker><Button variant="outline" type="button" aria-haspopup="dialog" data-trigger="">' +
    text +
    '</Button><input type="hidden" name="date" defaultValue="' +
    value +
    '"/><div data-calendar="" role="dialog" popover="auto" aria-label="Choose date"/></DatePicker>'
  )
}
const sync =
  'const date=root.querySelector<HTMLInputElement>("input[type=hidden]")!;function setDate(value:string){date.value=value;date.dispatchEvent(new Event("change",{bubbles:true}))}'
const range =
  'let start="";root.addEventListener("change",e=>{const value=(e.target as HTMLInputElement).value;const out=root.querySelector("output")!;if(!start){start=value;out.value="From "+value;return}const [a,b]=[start,value].sort();out.value=a+" – "+b;start="";queueMicrotask(()=>root.querySelectorAll<HTMLElement>("[data-date]").forEach(day=>{if(day.dataset.date!>=a&&day.dataset.date!<=b)day.style.backgroundColor="light-dark(#dbeafe,#1e3a8a)"}))},{signal})'
const calendar = (body, logic = "") => demo(body, logic, 450)
const dateField = `<div className="date-time-row">
  <span>Date</span>
  <DatePicker className="date-time-field" data-dropdown="" data-align="end">
    <Input type="date" name="date" aria-label="Date"/>
    <button type="button" data-trigger="" aria-label="Choose date" aria-haspopup="dialog"><CalendarIcon/></button>
    <div data-calendar="" role="dialog" popover="auto" aria-label="Choose date"/>
  </DatePicker>
</div>`
const timeField = (vue) => `<div className="date-time-row">
  <span>Time</span>
  <div className="date-time-field" data-align="end">
    <Input type="time" name="time" aria-label="Time" defaultValue="09:30"/>
    ${vue
      ? '<Popover aria-label="Choose time"><template #trigger><ClockIcon/></template>'
      : '<Popover aria-label="Choose time" trigger={<ClockIcon/>}>'}
      <div className="time-columns">
        <div><small>Hour</small><div role="group" aria-label="Hour"/></div>
        <div><small>Minute</small><div role="group" aria-label="Minute"/></div>
        <div><small>Period</small><div role="group" aria-label="AM or PM"/></div>
      </div>
      <div className="time-actions">
        <Button type="button" variant="ghost" size="sm" data-now="">Now</Button>
        <Button type="button" size="sm" data-done="">Done</Button>
      </div>
    </Popover>
  </div>
</div>`

const timeLogic = `
const input = root.querySelector<HTMLInputElement>("input[type=time]")!
const popup = root.querySelector<HTMLElement>(".ui-popover-panel")!
const groups = Array.from(popup.querySelectorAll<HTMLElement>('[role="group"]'))
const pad = (n:number) => String(n).padStart(2, "0")
popup.setAttribute("aria-label", "Choose time")

function readTime(){
  const [hour, minute] = (input.value || "09:30").split(":").map(Number)
  return [hour % 12 || 12, minute, hour >= 12 ? 1 : 0]
}
function syncTime(){
  const values = readTime()
  groups.forEach((group, i) => {
    for (const button of group.querySelectorAll("button")) {
      const current = Number(button.value) === values[i]
      button.setAttribute("aria-pressed", String(current))
      button.tabIndex = current ? 0 : -1
      if (current) group.scrollTop = button.offsetTop - (group.clientHeight - button.offsetHeight) / 2
    }
  })
}
function setTime(hour:number, minute:number){
  input.value = pad(hour) + ":" + pad(minute)
  input.dispatchEvent(new Event("input", {bubbles:true}))
  input.dispatchEvent(new Event("change", {bubbles:true}))
}
groups.forEach((group, column) => {
  const count = [12, 60, 2][column]
  for(let i=0; i<count; i++){
    const value = column === 0 ? i + 1 : i
    const option = document.createElement("button")
    option.type = "button"
    option.value = String(value)
    option.textContent = column === 2 ? ["AM","PM"][value] : pad(value)
    option.onclick = () => {
      const values = readTime()
      values[column] = value
      setTime(values[0] % 12 + values[2] * 12, values[1])
    }
    option.onkeydown = event => {
      const keys: Record<string,number> = {ArrowUp: i-1, ArrowDown: i+1, Home: 0, End: count-1}
      const next = keys[event.key]
      if (next === undefined) return
      event.preventDefault()
      const target = group.children[(next+count)%count] as HTMLButtonElement
      target.focus({preventScroll:true})
      target.click()
    }
    group.append(option)
  }
  signal.addEventListener("abort", () => group.replaceChildren())
})
input.addEventListener("input", syncTime, {signal})
popup.addEventListener("toggle", () => {
  if (!popup.matches(":popover-open")) return
  syncTime()
  groups[0].querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus({preventScroll:true})
}, {signal})
popup.querySelector("[data-now]")!.addEventListener("click", () => {
  const now = new Date()
  setTime(now.getHours(), now.getMinutes())
}, {signal})
popup.querySelector("[data-done]")!.addEventListener("click", () => popup.hidePopover(), {signal})
`

const timeStyles = `
.date-time-row {
  display:flex;
  align-items:center;
  justify-content:space-between;
  width:min(214px,100%);
  gap:8px;
  font-weight:500;
}
.date-time-row .date-time-field {
  position:relative;
  width:160px;
  min-width:0;
  font-weight:400;
  font-variant-numeric:tabular-nums;
}
.date-time-field > button:is(.ui-popover,[data-trigger]) {
  display:none;
}
@media (pointer:fine) {
  .date-time-field > input { padding-inline-end:32px; font-size:0.875rem; }
  .date-time-field > input::-webkit-calendar-picker-indicator { display:none; }
  .date-time-row .date-time-field > button:is(.ui-button.ui-popover,[data-trigger]) {
    position:absolute;
    inset-block-start:0;
    inset-inline-end:0;
    display:grid;
    place-items:center;
    justify-content:center;
    width:32px;
    height:32px;
    box-sizing:border-box;
    padding:0;
    border:2px solid transparent;
    border-radius:var(--radius,10px);
    background:transparent;
    color:var(--muted-foreground,light-dark(#737373,#a1a1a1));
  }
  .date-time-row .date-time-field > button.ui-button.ui-popover:not(:focus-visible) {
    box-shadow:none;
  }
  .date-time-field > [data-trigger]::after { content:none; }
  .date-time-row .date-time-field > button:is(.ui-button.ui-popover,[data-trigger]):is(:hover,[aria-expanded=true]) {
    background:var(--accent,light-dark(#f5f5f5,#262626)) padding-box;
    color:inherit;
  }
}
.date-time-field .ui-popover-panel {
  width:214px;
  padding:6px;
  color:var(--popover-foreground,light-dark(#000,#fafafa));
  background:var(--popover,light-dark(#fff,#171717));
}
.time-columns {
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  text-align:center;
}
.time-columns small {
  display:block;
  padding:3px 0 6px;
  font-size:12px;
  font-weight:500;
  color:var(--muted-foreground,light-dark(#737373,#a1a1a1));
}
.time-columns [role=group] {
  position:relative;
  max-height:140px;
  overflow:auto;
  overscroll-behavior:contain;
  scrollbar-width:thin;
  scrollbar-color:color-mix(in srgb, currentColor 24%, transparent) transparent;
  padding-inline:4px;
}
.time-columns > div + div {
  border-inline-start:1px solid var(--border,light-dark(#e5e5e5,#ffffff26));
}
.time-columns button {
  display:block;
  width:100%;
  height:28px;
  padding:0;
  box-sizing:border-box;
  border:0;
  border-radius:calc(var(--radius,10px) * .7);
  color:inherit;
  background:transparent;
  font:inherit;
}
.time-columns button:is(:hover,:focus-visible,[aria-pressed=true]) {
  background:var(--accent,light-dark(#f5f5f5,#262626));
  color:var(--accent-foreground,light-dark(#171717,#fafafa));
}
.time-columns button[aria-pressed=true] { font-weight:500; }
.time-columns button:focus-visible { outline:2px solid var(--ring,#a1a1a1); outline-offset:-2px; }
.time-actions {
  display:flex;
  justify-content:space-between;
  margin-top:6px;
  padding-top:6px;
  border-top:1px solid var(--border,light-dark(#e5e5e5,#ffffff26));
}
`
const timePicker = (body) => ({
  ...calendar(body + timeField(false), timeLogic),
  vue: body + timeField(true),
  css: timeStyles,
})
const decorate = (logic) =>
  'function decorate(){root.querySelectorAll<HTMLButtonElement>("[data-date]").forEach(day=>{const date=day.dataset.date!;' +
  logic +
  '})}decorate();const observer=new MutationObserver(decorate);observer.observe(root.querySelector("[data-calendar]")!,{childList:true});signal.addEventListener("abort",()=>observer.disconnect())'
const inputDate = '<Input type="date" aria-label="Date"/>'
const chartData =
  'const data=[{label:"Jan",value:186},{label:"Feb",value:305},{label:"Mar",value:237},{label:"Apr",value:73},{label:"May",value:209},{label:"Jun",value:214}]'
const plot = (type, logic = "", extra = "", tone = "#2563eb") =>
  demo(
    '<Chart label="Desktop visitors" data={data} type="' +
      type +
      '" color="' +
      tone +
      '"/>' +
      extra,
    logic,
    370,
    chartData
  )
export default {
  calendar: {
    basic: calendar(cal("", "")),
    hijri: calendar(cal('lang="en-u-ca-islamic-umalqura"')),
    range: calendar(
      cal() + "<output>Select a start and end date</output>",
      range
    ),
    caption: calendar(
      '<Input type="month" aria-label="Jump to month" defaultValue="2026-06"/>' +
        cal(),
      sync +
        ';root.querySelector("input[type=month]")!.addEventListener("change",e=>setDate((e.target as HTMLInputElement).value+"-01"),{signal})'
    ),
    presets: calendar(
      row(
        ...["Today", "Tomorrow", "Next week"].map((n, i) =>
          button(n, 'data-offset="' + [0, 1, 7][i] + '"')
        )
      ) + cal(),
      sync +
        ';root.querySelectorAll<HTMLButtonElement>("[data-offset]").forEach(el=>el.addEventListener("click",()=>{const d=new Date();d.setDate(d.getDate()+Number(el.dataset.offset));setDate(new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10))},{signal}))'
    ),
    time: timePicker(cal()),
    "booked-dates": calendar(
      cal() + hint("Struck-through dates are unavailable."),
      decorate(
        'if(["2026-06-11","2026-06-12","2026-06-19"].includes(date)){day.disabled=true;day.style.textDecoration="line-through"}'
      )
    ),
    "custom-days": calendar(
      cal() + hint("Outlined dates have appointments."),
      decorate(
        'if(date.endsWith("-08")||date.endsWith("-21"))day.style.boxShadow="inset 0 0 0 2px #2563eb"'
      )
    ),
    "week-numbers": calendar(cal('data-week-numbers=""')),
    multiple: calendar(
      cal() + "<output>Pick multiple days</output>",
      'const selected=new Set<string>();root.addEventListener("change",event=>{const day=(event.target as HTMLInputElement).value;if(selected.has(day))selected.delete(day);else selected.add(day);root.querySelector("output")!.value=Array.from(selected).join(", ");queueMicrotask(()=>root.querySelectorAll<HTMLElement>("[data-date]").forEach(el=>el.setAttribute("aria-pressed",String(selected.has(el.dataset.date!)))))},{signal})'
    ),
  },
  "date-picker": {
    basic: calendar(picker("Pick a date")),
    range: calendar(
      picker("Choose date range") +
        "<output>Choose a start and end date</output>",
      range
    ),
    dob: calendar(
      "<strong>Date of birth</strong>" +
        inputDate +
        picker("Choose birthday", "2000-01-01"),
      sync +
        ';const input=root.querySelector<HTMLInputElement>("input[type=date]")!;input.value=date.value;input.addEventListener("change",()=>setDate(input.value),{signal});date.addEventListener("change",()=>input.value=date.value,{signal})'
    ),
    input: calendar(
      row(inputDate, picker("Calendar")),
      sync +
        ';const el=root.querySelector<HTMLInputElement>("input[type=date]")!;el.addEventListener("change",()=>setDate(el.value),{signal});date.addEventListener("change",()=>el.value=date.value,{signal})'
    ),
    time: timePicker(dateField),
    "natural-language": calendar(
      row(input("Today, tomorrow or next week"), button("Apply")) +
        picker() +
        "<output/>",
      sync +
        ';root.querySelector("button")!.addEventListener("click",()=>{const text=root.querySelector("input")!.value.trim().toLowerCase();const days:Record<string,number>={today:0,tomorrow:1,"next week":7};const output=root.querySelector("output")!;if(!Object.hasOwn(days,text)){output.value="Try today, tomorrow or next week";return}const d=new Date();d.setDate(d.getDate()+days[text]);setDate(new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10));output.value=""},{signal})'
    ),
  },
  chart: {
    example: plot(
      "bar",
      'root.querySelectorAll("line,text").forEach(el=>el.remove())'
    ),
    "example-grid": plot(
      "bar",
      'root.querySelectorAll("text").forEach(el=>el.remove())'
    ),
    "example-axis": plot("bar"),
    "example-tooltip": plot(
      "line",
      "",
      hint("Hover or focus a point to see its value.")
    ),
    "example-legend": plot(
      "area",
      "",
      row('<span style="color:#2563eb">●</span>', "Desktop visitors")
    ),
    tooltip: plot(
      "line",
      'root.querySelectorAll("g").forEach(g=>{const t=document.createElementNS("http://www.w3.org/2000/svg","title");t.textContent=g.getAttribute("aria-label");g.append(t)})',
      "",
      "#059669"
    ),
  },
}
