import {
  border,
  button,
  check,
  col,
  demo,
  hint,
  input,
  pad,
  row,
  spin,
  tag,
} from "./shared.mjs"

const choice = (title, values, type = "radio", attrs = "") =>
  "<fieldset><legend>" +
  title +
  "</legend>" +
  values
    .map(
      (v) =>
        "<Label>" +
        (type === "checkbox" ? "<Checkbox" : '<input type="radio"') +
        ' name="topic" value="' +
        v +
        '" ' +
        attrs +
        "/>" +
        v +
        "</Label>"
    )
    .join("") +
  "</fieldset>"
const topic = choice("What are you building?", ["Website", "App"])
const note =
  '<fieldset hidden><legend>What should we know?</legend><Textarea name="notes" aria-label="Notes"/></fieldset>'
const survey = (body = topic + note, header = "", footer = "") =>
  "<Questionnaire>" +
  header +
  body +
  "<footer><output/>" +
  footer +
  '<Button variant="outline" type="button" data-prev="">Back</Button><Button type="submit" data-next="">Next</Button></footer></Questionnaire>'
const popup = (text, content, side = false) =>
  demo(
    button(text) +
      '<dialog style="' +
      pad +
      ";width:min(80%,22rem);color:inherit;background:light-dark(white,#171717);" +
      (side ? "margin:0 0 0 auto;height:100%;border-radius:0;" : "") +
      '">' +
      content +
      '<form method="dialog" style="text-align:right;margin-top:12px"><Button variant="outline" type="submit">Close</Button></form></dialog>',
    'const dialog=root.querySelector("dialog")!;root.querySelector("button")!.addEventListener("click",()=>dialog.showModal(),{signal})',
    380
  )
const detail = (label, content, open = false) =>
  "<details " +
  (open ? "open" : "") +
  "><summary>" +
  label +
  "</summary><div>" +
  content +
  "</div></details>"
const trace = (...lines) => col("<Trace>" + lines.join("") + "</Trace>")
const checks = detail("Ran tests", "All 24 tests passed.")
const files = detail("Read 2 files", "index.html<br/>styles.css")
const link =
  '<a href="/docs/components" target="_blank" rel="noreferrer">Component documentation</a>'
const onStep = (code) =>
  'const form=root.querySelector("form")!;const update=()=>{' +
  code +
  '};update();form.addEventListener("click",()=>queueMicrotask(update),{signal});form.addEventListener("submit",()=>queueMicrotask(update),{signal})'
export default {
  questionnaire: {
    multiple: demo(
      survey(
        choice(
          "Choose all that apply",
          ["Research", "Design", "Development"],
          "checkbox"
        ) + note
      ),
      "",
      310
    ),
    freeform: survey(note.replace(" hidden", "")),
    skip: demo(
      survey(topic + note, "", button("Skip", 'data-skip=""')),
      'const skip=root.querySelector<HTMLButtonElement>("[data-skip]")!;skip.addEventListener("click",()=>{const current=root.querySelector("fieldset:not([hidden])");if(!current)return;current.querySelectorAll("input").forEach(i=>i.checked=false);const area=current.querySelector("textarea");if(area)area.value="";root.querySelector("form")!.requestSubmit()},{signal})'
    ),
    shortcuts: demo(
      survey(choice("Press 1 or 2", ["1 · Personal", "2 · Work"]) + note),
      'root.addEventListener("keydown",event=>{if(!["1","2"].includes(event.key))return;root.querySelectorAll("fieldset:not([hidden]) input")[Number(event.key)-1]?.dispatchEvent(new MouseEvent("click",{bubbles:true}))},{signal});root.tabIndex=0'
    ),
    validation: survey(
      "<fieldset><legend>Enter a project code</legend>" +
        input(
          "Three capital letters",
          'name="code" required pattern="[A-Z]{3}" title="Enter three capital letters"'
        ) +
        "</fieldset>"
    ),
    controlled: demo(
      survey() + '<span aria-live="polite"/>',
      'const form=root.querySelector("form")!;const update=()=>root.querySelector("span")!.textContent="Selection · "+(new FormData(form).get("topic")??"None");update();form.addEventListener("change",update,{signal});form.addEventListener("reset",()=>queueMicrotask(update),{signal})',
      300
    ),
    resume: demo(
      survey(
        topic.replace('value="App"', 'value="App" defaultChecked') + note,
        hint("Resumed from a saved draft")
      ),
      'root.querySelector("form")!.requestSubmit()',
      300
    ),
    conditional: demo(
      survey(topic + note),
      'root.addEventListener("change",()=>{root.querySelectorAll("legend")[1].textContent=new FormData(root.querySelector("form")!).get("topic")==="App"?"Which mobile platforms?":"What is your domain name?"},{signal})'
    ),
    "navigation-state": demo(
      survey() + "<span/>",
      onStep(
        'root.querySelector("span")!.textContent=form.querySelector<HTMLButtonElement>("[data-prev]")!.disabled?"First step · Back disabled":"You can review previous answers"'
      ),
      310
    ),
    progress: demo(
      survey(
        topic + note,
        '<Progress aria-label="Survey progress" style="width:100%" max={2} value={0}/>'
      ),
      onStep(
        'const current=Array.from(form.querySelectorAll("fieldset")).findIndex(f=>!f.hidden);root.querySelector("progress")!.value=current<0?2:current'
      ),
      300
    ),
    animated: demo(
      survey(),
      onStep(
        'if(!matchMedia("(prefers-reduced-motion: reduce)").matches)form.querySelector("fieldset:not([hidden])")?.animate([{opacity:0,transform:"translateX(12px)"},{opacity:1,transform:"translateX(0)"}],{duration:270})'
      )
    ),
    card: demo(
      survey(
        topic + note,
        "<header><strong>Project setup</strong><br/>" +
          hint("Tell us about your project.") +
          "</header>"
      ),
      "",
      330
    ),
    dialog: popup("Start questionnaire", survey()),
  },
  trace: {
    static: trace(
      "<strong>Reviewed files</strong>",
      "Verified imports and formatting."
    ),
    status: trace(row(check, "Read files"), row(spin, "Running tests")),
    description: trace(
      "<strong>Updated navigation</strong>",
      hint("3 files edited in 12 seconds.")
    ),
    collapsible: trace(detail("View build log", "Compiled 2 modules in 1.4s.")),
    open: trace(detail("Changed files", "page.tsx<br/>layout.tsx", true)),
    link: trace("Found a reference", link),
    dialog: popup("Show activity", trace(files, checks)),
    sheet: popup(
      "View timeline",
      trace("<strong>Activity</strong>", files, checks),
      true
    ),
    group: trace(detail("Completed two tasks", files + checks, true)),
    sources: trace(
      detail(
        "Sources",
        link +
          '<br/><a href="https://developer.mozilla.org/en-US/docs/Web" target="_blank" rel="noreferrer">MDN Web Docs</a>',
        true
      )
    ),
    steps: trace(
      "<strong>1 · Review</strong>",
      files,
      "<strong>2 · Verify</strong>",
      checks
    ),
    commit: trace(
      detail(
        "Updated form validation",
        "<code>c5bc0d2</code> · 2 files changed<br/>" +
          tag("+21") +
          " " +
          tag("−5"),
        true
      )
    ),
    turn: trace(
      "<strong>Update the dashboard</strong>",
      files,
      "Revised the layout and labels.",
      checks
    ),
    thinking: trace(
      row(spin, "Analyzing…"),
      detail("Current task", "Comparing the available options.")
    ),
    "tool-calls": trace(
      detail("readFile", "<code>src/index.ts</code>", true),
      detail("runTests", "<code>24 passed · 0 failed</code>", true)
    ),
  },
}
