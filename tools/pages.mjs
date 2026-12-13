import {
  avatar,
  border,
  demo,
  flex,
  hint,
  brandMark,
  muted,
} from "./examples/shared.mjs"

const grid = "display:grid;min-width:0;gap:18px"
const wide = grid + ";width:min(100%,67rem)"
const title = (label, description) =>
  '<div><h1 style="font-size:28px;line-height:1.2;letter-spacing:-.04em;margin:0 0 6px">' +
  label +
  "</h1>" +
  hint(description) +
  "</div>"
const bar = (left, right) =>
  '<div style="' +
  flex +
  ';justify-content:space-between">' +
  left +
  right +
  "</div>"
const hero = (label, description, action) =>
  bar(title(label, description), action)
const split = (a, b) =>
  '<div style="' +
  grid +
  ';grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))">' +
  a +
  b +
  "</div>"
const field = (name, body) =>
  '<label style="display:grid;gap:7px;font-weight:500">' +
  name +
  body +
  "</label>"
const shell = (body, attrs = "") =>
  '<div style="' + wide + '" ' + attrs + ">" + body + "</div>"
const brand =
  '<strong style="' +
  flex +
  ';font-size:16px">' +
  brandMark("M4 20 14 4M11 20 21 4") +
  " Acme Inc.</strong>"
const metrics = [
  ["Total revenue", "$45,231.89", "+20.1%"],
  ["Subscriptions", "+2,350", "+18.2%"],
  ["Sales", "+12,234", "+9.4%"],
  ["Active now", "573", "+12.0%"],
]
const sales = [
  ["Olivia Martin", "1,999"],
  ["Jackson Lee", "39"],
  ["Isabella Nguyen", "299"],
  ["William Chen", "99"],
  ["Sofia Davis", "39"],
]
const overview =
  '<div style="' +
  grid +
  ';grid-template-columns:repeat(auto-fit,minmax(min(100%,13rem),1fr))">' +
  metrics
    .map(
      ([label, amount, delta]) =>
        "<Card><CardHeader>" +
        label +
        '</CardHeader><CardContent><strong style="font-size:24px;letter-spacing:-.03em">' +
        amount +
        "</strong><br/>" +
        hint(delta + " from last month") +
        "</CardContent></Card>"
    )
    .join("") +
  "</div>"
const latest =
  "<Card><CardHeader><h2>Recent sales</h2><p>Five latest transactions</p></CardHeader>" +
  sales
    .map(([name, amount]) =>
      bar(
        '<div style="' +
          flex +
          '">' +
          avatar(
            name
              .split(" ")
              .map((w) => w[0])
              .join("")
          ) +
          name +
          "</div>",
        "<strong>+$" + amount + ".00</strong>"
      )
    )
    .join("") +
  "</Card>"
const chart =
  '<Card><CardHeader><h2>Overview</h2><p>Sales by month</p></CardHeader><CardContent><Chart label="Revenue ($)" data={data} color="currentColor"/></CardContent></Card>'
const tasks = [
  ["8782", "Document the new date picker", "In progress", "Medium"],
  ["7878", "Review account permissions", "Backlog", "High"],
  ["7839", "Test the mobile sidebar", "Todo", "Medium"],
  ["5562", "Update the billing overview", "Done", "Low"],
  ["8686", "Add keyboard shortcuts", "Todo", "High"],
  ["1280", "Polish the search field", "In progress", "Low"],
  ["7262", "Prepare release notes", "Backlog", "Medium"],
  ["0587", "Check the signup form", "Done", "High"],
]
const table =
  "<Table><table><thead><tr><th>Task</th><th>Title</th><th>Status</th><th>Priority</th></tr></thead><tbody>" +
  tasks
    .map(
      ([id, text, status, priority]) =>
        '<tr data-status="' +
        status +
        '"><td>TASK-' +
        id +
        "</td><td>" +
        text +
        '</td><td><Badge variant="' +
        (status === "Done" ? "default" : "secondary") +
        '">' +
        status +
        "</Badge></td><td>" +
        priority +
        "</td></tr>"
    )
    .join("") +
  "</tbody></table></Table>"
const filters =
  '<div style="' +
  flex +
  '"><Input type="search" placeholder="Filter tasks…" aria-label="Filter tasks" style="max-width:18rem"/><Select name="status" aria-label="Status" items={statuses} placeholder="All statuses"/><Button variant="outline" type="button" data-clear="">Clear search</Button></div>'
const editor =
  '<Card><CardHeader><h2>Input</h2><p>Try a local text transformation.</p></CardHeader><CardContent><Textarea aria-label="Your text" placeholder="Type or paste text here…" style="height:16rem;resize:vertical"/></CardContent><CardFooter><Button type="submit">Run</Button><Button type="button" variant="outline" data-reset="">Clear</Button></CardFooter></Card>'
const output =
  '<Card><CardHeader><h2>Result</h2><p>Processed in your browser</p></CardHeader><CardContent><output style="white-space:pre-wrap;overflow-wrap:anywhere">Run to see the result.</output></CardContent></Card>'
const page = (title, parts, body, logic, setup = "", height = 640) => ({
  title,
  parts,
  ...demo(body, logic, height, setup),
})
export const pages = {
  dashboard: page(
    "Dashboard",
    ["button", "card", "chart", "avatar"],
    shell(
      bar(brand, avatar("JD")) +
        hero(
          "Dashboard",
          "January – December 2026",
          '<Button variant="outline" type="button">Download CSV</Button>'
        ) +
        overview +
        split(chart, latest)
    ),
    'root.querySelector("button")!.addEventListener("click",()=>{const csv=["Month,Revenue",...data.map(row=>row.label+","+row.value)].join("\\n");const file=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));const link=document.createElement("a");link.href=file;link.download="revenue.csv";link.click();setTimeout(()=>URL.revokeObjectURL(file),1000)},{signal})',
    'const data=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((label,i)=>({label,value:[2410,3540,1730,2980,4510,2720,3890,5010,2790,4670,5330,5651.89][i]}))',
    740
  ),
  tasks: page(
    "Tasks",
    ["input", "select", "button", "badge", "table", "avatar"],
    shell(
      hero(
        "Welcome back!",
        "Here are your tasks for this month.",
        avatar("JD")
      ) +
        filters +
        table +
        '<output aria-live="polite"/>'
    ),
    'const search=root.querySelector<HTMLInputElement>("input[type=search]")!;const rows=Array.from(root.querySelectorAll<HTMLTableRowElement>("tbody tr"));function update(){const term=search.value.toLowerCase();const status=root.querySelector<HTMLInputElement>("[name=status]")?.value;let shown=0;for(const row of rows){row.hidden=!row.textContent?.toLowerCase().includes(term)||Boolean(status&&status!==row.dataset.status);if(!row.hidden)shown++}root.querySelector("output")!.value=shown+" of "+rows.length+" tasks"}update();root.addEventListener("input",update,{signal});root.addEventListener("click",()=>requestAnimationFrame(update),{signal});root.addEventListener("keyup",update,{signal});root.querySelector("[data-clear]")!.addEventListener("click",()=>{search.value="";search.focus();update()},{signal})',
    'const statuses=["","Backlog","Todo","In progress","Done"].map(value=>({value,label:value||"All statuses"}))'
  ),
  authentication: page(
    "Authentication",
    ["button", "input"],
    shell(
      split(
        '<aside style="display:flex;flex-direction:column;justify-content:space-between;gap:64px;background:#18181b;color:white;padding:clamp(24px,4vw,48px);border-radius:16px">' +
          brand +
          '<div><p style="font-size:19px;line-height:1.5">“We can share a working design with the entire team in minutes.”</p>Olivia Martin</div></aside>',
        '<form style="' +
          grid +
          ';align-content:center;max-width:22rem;width:100%;margin:auto;padding-block:64px;text-align:center">' +
          title(
            "Create an account",
            "Enter your email to preview the sign-up flow."
          ) +
          '<Input type="email" name="email" aria-label="Email" placeholder="name@example.com" autoComplete="email" required/><Button type="submit">Continue with email</Button><output aria-live="polite">' +
          hint("Demo only. No account will be created.") +
          "</output></form>"
      )
    ),
    'const form=root.querySelector("form")!;form.addEventListener("submit",event=>{event.preventDefault();root.querySelector("output")!.value="Email accepted for this preview. No message was sent."},{signal})',
    "",
    520
  ),
  playground: page(
    "Playground",
    ["button", "card", "select", "textarea"],
    shell(
      '<form style="' +
        grid +
        '">' +
        hero(
          "Playground",
          "Experiment with your text.",
          '<Select items={modes} name="mode" aria-label="Transformation" placeholder="Uppercase"/>'
        ) +
        split(editor, output) +
        "</form>"
    ),
    'const form=root.querySelector("form")!;const input=root.querySelector("textarea")!;const output=root.querySelector("output")!;form.addEventListener("submit",event=>{event.preventDefault();const mode=new FormData(form).get("mode");const value=input.value.trim();output.value=!value?"Enter some text first.":mode==="lower"?value.toLowerCase():mode==="count"?value.split(/\\s+/).length+" words":value.toUpperCase()},{signal});root.querySelector("[data-reset]")!.addEventListener("click",()=>{input.value="";output.value="Run to see the result.";input.focus()},{signal})',
    'const modes=[{value:"upper",label:"Uppercase"},{value:"lower",label:"Lowercase"},{value:"count",label:"Word count"}]',
    580
  ),
  rtl: page(
    "Right to left",
    ["card", "badge", "input", "button", "switch"],
    '<div dir="rtl" lang="ar" style="' +
      grid +
      ';width:min(100%,32rem)">' +
      hero(
        "إعدادات الحساب",
        "إدارة معلوماتك الشخصية",
        '<Badge variant="secondary">نشط</Badge>'
      ) +
      '<Card><CardHeader><h2>الملف الشخصي</h2><p>يمكنك تعديل اسمك وعنوان بريدك الإلكتروني.</p></CardHeader><CardContent><form style="' +
      grid +
      '">' +
      field("الاسم", '<Input name="name" placeholder="سارة أحمد" required/>') +
      field(
        "البريد الإلكتروني",
        '<Input type="email" dir="ltr" name="email" placeholder="sara@example.com" required/>'
      ) +
      bar("إشعارات البريد الإلكتروني", '<Switch aria-label="الإشعارات"/>') +
      '<Button type="submit">حفظ التغييرات</Button><output aria-live="polite"/></form></CardContent></Card></div>',
    'root.querySelector("form")!.addEventListener("submit",event=>{event.preventDefault();root.querySelector("output")!.value="تم حفظ التغييرات في المعاينة"},{signal})',
    "",
    520
  ),
}
