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
const time = '<Label>Time <Input type="time" defaultValue="09:30"/></Label>'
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
    time: calendar(cal() + time),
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
    time: calendar(picker() + time),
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
