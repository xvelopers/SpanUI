import { field, peoplePicker, row } from "./shared.mjs"

function initial(body, setup = "", height = 240) {
  return {
    body,
    vue: body
      .replaceAll("defaultValue=", "model-value=")
      .replaceAll(/model-value=\{(\w+)\}/g, ':model-value="$1"'),
    setup,
    height,
  }
}
const checkout =
  'const steps=[{title:"Details",description:"Your name"},{title:"Contact",description:"Your email"},{title:"Review",description:"Check details"}]'
const wizard =
  '<form style="' +
  field +
  '"><Stepper steps={steps} linear /><Label>Name <Input required name="name"/></Label><Label hidden>Email <Input required type="email" name="email"/></Label><output hidden></output><Button type="submit">Next</Button></form>'
const wizardLogic = `
const form=root.querySelector("form")!
const buttons=Array.from(form.querySelectorAll<HTMLButtonElement>('nav button'))
const labels=Array.from(form.querySelectorAll("label"))
const output=form.querySelector("output")!
const next=form.querySelector("button[type=submit]")!
let current=0
buttons.forEach((button,i)=>button.addEventListener("click",()=>{
current=i
labels.forEach((label,j)=>label.hidden=i!==j)
output.hidden=i!==2
output.textContent=Array.from(form.querySelectorAll("input")).map(v=>v.value).join(" · ")
next.textContent=i===2?"Confirm":"Next"
},{signal}))
form.noValidate=true
form.addEventListener("submit",event=>{
event.preventDefault()
if(current===2){
const invalid=labels.findIndex(l=>!l.querySelector("input")!.validity.valid)
if(invalid>=0)buttons[invalid].click()
else {output.textContent="Confirmed";return}
}
if(labels[current].querySelector("input")!.reportValidity())buttons[current+1].click()
},{signal})`
function notices(body, logic = "", setup = "", height = 288) {
  return {
    body,
    vue: body.replaceAll(/onClick=\{(\w+)\}/g, '@click="$1"'),
    client: true,
    setup: 'import { toast } from "./sonner"\n' + setup,
    vueSetup: 'import { toast } from "./sonner.vue"\n' + setup,
    logic,
    height,
  }
}
const triggers = ["Default", "Success", "Info", "Warning", "Error", "Promise"]
const positions = [
  "Top Left",
  "Top Center",
  "Top Right",
  "Bottom Left",
  "Bottom Center",
  "Bottom Right",
]
function showButtons(labels) {
  return (
    "<Sonner>" +
    row(
      ...labels.map(
        (label) =>
          '<Button variant="outline" data-trigger="" type="button" onClick={show' +
          label.replaceAll(" ", "") +
          "}>" +
          label +
          "</Button>"
      )
    ) +
    "</Sonner>"
  )
}
export default {
  "number-field": {
    disabled: initial('<NumberField label="Age" defaultValue={18} disabled/>'),
    decimal: initial(
      '<NumberField label="Weight" defaultValue={amount} step={increment} formatOptions={format} min={0}/>',
      "const amount=2.75,increment=0.25,format={minimumFractionDigits:2,maximumFractionDigits:2}"
    ),
    percentage: initial(
      '<NumberField label="Discount" defaultValue={amount} min={0} max={1} step={increment} formatOptions={format}/>',
      "const amount=0.25,increment=0.01,format={style:'percent'} as const"
    ),
    currency: initial(
      '<NumberField label="Price" defaultValue={amount} locale="de-DE" step={increment} formatOptions={format}/>',
      "const amount=1299.99,increment=0.01,format={style:'currency',currency:'EUR',maximumFractionDigits:2} as const"
    ),
    form: {
      ...initial(
        '<form style="display:grid;gap:12px"><NumberField label="Seats" name="seats" min={1} max={8} defaultValue={2}/><Button type="submit">Reserve</Button><output/></form>'
      ),
      logic:
        'const form=root.querySelector("form")!;form.addEventListener("submit",e=>{e.preventDefault();root.querySelector("output")!.textContent="Seats reserved • "+new FormData(form).get("seats")},{signal})',
    },
    rtl: null,
  },
  "multi-select": {
    "custom-options": peoplePicker(true),
    compact: initial(
      '<MultiSelect compact label="Project labels" items={items} defaultValue={selected} placeholder="Filter labels…"/>',
      'const items=["Design","Feature","Bug","Mobile","Backend","Testing"].map(label=>({label,value:label.toLowerCase()})),selected=["design","mobile","testing"]',
      464
    ),
    grouped: initial(
      '<MultiSelect label="Teams" items={items} placeholder="Find teams…"/>',
      'const items=[{group:"Engineering",label:"Frontend",value:"frontend"},{group:"Engineering",label:"Backend",value:"backend"},{group:"Engineering",label:"Platform",value:"platform",disabled:true},{group:"Design",label:"Product design",value:"product"},{group:"Design",label:"Research",value:"research"}]',
      480
    ),
    limit: initial(
      '<MultiSelect label="Choose up to two languages" max={2} items={items} defaultValue={selected} placeholder="Up to two…"/>',
      'const items=["English","Dutch","German","Spanish"].map(label=>({label,value:label.toLowerCase()})),selected=["dutch"]',
      352
    ),
    disabled: initial(
      '<MultiSelect disabled label="Permissions" items={items} defaultValue={selected}/>',
      'const items=[{label:"Read",value:"read"},{label:"Write",value:"write"}],selected=["read","write"]'
    ),
    rtl: null,
  },
  "tags-input": {
    "tags-with-listbox": initial(
      '<div style="width:min(100%,300px);padding-bottom:160px"><TagsInput suggestions={fruits} placeholder="Find a fruit" defaultValue={selected}/></div>',
      'const fruits=["Apple","Banana","Grape","Kiwi","Mango","Orange"],selected=["Apple"]',
      360
    ),
    limit: initial(
      '<TagsInput label="Choose up to three" max={3} placeholder="Up to three tags" defaultValue={selected}/>',
      'const selected=["Design","Web"]'
    ),
    disabled: initial(
      "<TagsInput disabled defaultValue={selected}/>",
      'const selected=["Read","Write"]'
    ),
    rtl: null,
  },
  stepper: {
    horizontal: initial("<Stepper steps={steps} defaultValue={2}/>", checkout),
    vertical: initial(
      "<Stepper steps={steps} defaultValue={2} vertical/>",
      checkout
    ),
    form: { body: wizard, logic: wizardLogic, setup: checkout, height: 380 },
    rtl: null,
  },
  "range-calendar": {
    "single-month": { body: "<RangeCalendar singleMonth/>", height: 416 },
    "date-limits": initial(
      '<RangeCalendar name="stay" min="2028-02-14" max="2028-03-15" defaultValue={stay}/>',
      'const stay={start:"2028-02-26",end:"2028-03-02"}',
      416
    ),
    localized: { body: '<RangeCalendar locale="fr-FR"/>', height: 416 },
    rtl: null,
  },
  sonner: {
    types: notices(
      showButtons(triggers),
      "",
      `function showDefault(){toast("Event has been created")}
      function showSuccess(){toast("Event saved",{type:"success"})}
      function showInfo(){toast("Doors open 10 minutes before the event",{type:"info"})}
      function showWarning(){toast("Choose a start time after 8 AM",{type:"warning"})}
      function showError(){toast("Could not save event",{type:"error"})}
      function showPromise(){
        const save = new Promise<string>(resolve=>setTimeout(()=>resolve("Event saved"),1800))
        toast.promise(save,{loading:"Loading...",success:result=>result,error:"Could not save event"})
      }`
    ),
    description: notices(
      '<Sonner><Button variant="outline" data-trigger="" type="button" onClick={notify}>Show Toast</Button></Sonner>',
      "",
      'function notify(){toast("Event has been created",{description:"Monday, January 3rd at 6:00pm"})}'
    ),
    position: notices(
      showButtons(positions),
      "",
      positions
        .map(
          (label) =>
            "function show" +
            label.replaceAll(" ", "") +
            '(){toast("Event has been created",{position:"' +
            label.toLowerCase().replace(" ", "-") +
            '"})}'
        )
        .join("\n")
    ),
    "with-dialog": notices(
      '<Sonner><Button variant="outline" type="button" data-trigger="" data-open="">Delete file</Button><dialog style="color:inherit;background:var(--background,light-dark(white,#171717));border-radius:10px;border:1px solid #8885"><form method="dialog"><p>Move file to trash?</p>' +
        row(
          '<Button variant="outline" type="submit" data-trigger="" value="cancel">Cancel</Button>',
          '<Button variant="outline" type="submit" data-trigger="" value="delete">Delete</Button>'
        ) +
        "</form></dialog></Sonner>",
      'const dialog=root.querySelector("dialog")!;root.querySelector("[data-open]")!.addEventListener("click",()=>dialog.showModal(),{signal});dialog.addEventListener("close",()=>{if(dialog.returnValue==="delete")toast("File moved to trash",{action:{label:"Undo",onClick:()=>toast("File restored")}});dialog.returnValue=""},{signal})'
    ),
    "bottom-position": notices(
      '<Sonner position="bottom" limit={2}><Button variant="outline" data-trigger="" type="button" onClick={notify}>Add message</Button></Sonner>',
      "",
      'let count=0;function notify(){toast("Message "+ ++count,{duration:3000})}'
    ),
    rtl: null,
  },
}
