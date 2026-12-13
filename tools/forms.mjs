import { icon } from "./examples/shared.mjs"

export const validationImport = 'import {useForm} from "./use-form"\n'

export function field(
  name,
  title,
  attrs = "",
  hint = "",
  control = "Input",
  options = {}
) {
  const ref = "{uid+'-" + name + "'}"
  const description =
    "{uid+'-" +
    name +
    "-error'" +
    (hint ? "+' '+uid+'-" + name + "-hint'" : "") +
    "}"
  const props =
    ' name="' +
    name +
    '" id=' +
    ref +
    " aria-describedby=" +
    description +
    " " +
    attrs
  const label = "<FieldLabel htmlFor=" + ref + ">" + title + "</FieldLabel>"
  return (
    (options.attributes ? "<Field " + options.attributes + ">" : "<Field>") +
    (control === "Checkbox"
      ? "<FieldLabel><Checkbox" + props + "/>" + title + "</FieldLabel>"
      : (options.action
          ? '<div className="inline">' + label + options.action + "</div>"
          : label) +
        "<" +
        control +
        props +
        "/>") +
    (hint
      ? "<FieldDescription id={uid+'-" +
        name +
        "-hint'}>" +
        hint +
        "</FieldDescription>"
      : "") +
    "<FieldError id={uid+'-" +
    name +
    "-error'}/></Field>"
  )
}
const email = field(
  "email",
  "Email",
  'type="email" autoComplete="email" placeholder="you@example.com" required'
)
const fullName = field(
  "name",
  "Full name",
  'autoComplete="name" placeholder="Alex Morgan" minLength={2} maxLength={70} required'
)
const username = field(
  "username",
  "Username",
  'autoComplete="username" placeholder="alex_m" required pattern="[a-zA-Z0-9_]{3,20}" title="Use 3 to 20 letters, digits or underscores."'
)
const reset =
  '<Button type="reset" variant="outline" style="margin-inline-end:auto">Reset</Button>'
function form(opts) {
  const {
    title,
    heading,
    intro,
    fields,
    mode = "submit",
    height = 570,
    action = "Submit",
    before = "",
    rule = "",
    submit = "",
    success = "Form validated.",
    setup = "",
    reactSetup = "",
    vueSetup = "",
    logic = "",
    vueFields = fields,
    reactAttrs = "",
    vueAttrs = "",
  } = opts
  function template(vue) {
    const html =
      '<form method="post" style="box-sizing:border-box;width:min(100%,29rem);padding:clamp(12px,4vw,16px)" ' +
      (vue ? ':ref="form.ref" ' + vueAttrs : "ref={form.ref} " + reactAttrs) +
      '><Card size="lg"><CardHeader><h2>' +
      heading +
      "</h2><p>" +
      intro +
      '</p></CardHeader><CardContent><FieldGroup aria-label="' +
      heading +
      '">' +
      (vue ? vueFields : fields) +
      "</FieldGroup></CardContent><CardFooter>" +
      reset +
      before +
      '<Button type="submit">' +
      action +
      '</Button><output role="status" aria-live="polite"></output></CardFooter></Card></form>'
    return vue
      ? html
          .replaceAll("aria-describedby={", ":aria-describedby={")
          .replaceAll(
            /:aria-describedby=\{([^}]+)\}/g,
            ':aria-describedby="$1"'
          )
          .replaceAll("autoComplete=", "autocomplete=")
          .replaceAll("minLength=", "minlength=")
          .replaceAll("maxLength=", "maxlength=")
      : html
  }
  const imports =
    (opts.core
      ? 'import {createForm} from "./form-validation"\n'
      : validationImport) +
    (setup.includes("Problems")
      ? 'import {type Problems} from "./form-validation"\n'
      : "") +
    setup
  const send =
    submit ||
    'form.dispatchEvent(new CustomEvent("pureui:submit",{detail:data,bubbles:true}))'
  const controller =
    (opts.core ? "createForm" : "useForm") +
    "({mode:" +
    JSON.stringify(mode) +
    ",success:" +
    JSON.stringify(success) +
    "," +
    (opts.options ?? "") +
    (rule ? "rule(field,data){" + rule + "}," : "") +
    (logic
      ? "mount(form,signal){" + logic + "\nreturn async(data)=>{" + send + "}}"
      : "async submit(data,signal,form){" + send + "}") +
    "})\n"
  return {
    title,
    height,
    parts: [],
    client: true,
    css: opts.css,
    body: template(false),
    vue: opts.core
      ? template(true).replace(':ref="form.ref"', ':ref="attach"')
      : template(true),
    setup: imports,
    reactSetup:
      "const uid=React.useId()\n" +
      (opts.core
        ? "const [form]=React.useState(()=>" + controller + ")\n"
        : "const form=" + controller) +
      reactSetup,
    vueSetup:
      'import {useId} from "vue"\n' +
      imports +
      "\nconst uid=useId()\n" +
      "const form=" +
      controller +
      vueSetup,
  }
}

const formBlocks = {
  "form-bug-report": form({
    title: "Bug report with screenshot validation",
    heading: "Report a bug",
    intro: "Tell us what went wrong so we can reproduce it.",
    fields:
      field(
        "title",
        "Title",
        'placeholder="Search closes when I type" required minLength={5} maxLength={80}'
      ) +
      field(
        "description",
        "Description",
        'placeholder="What did you expect to happen?" required minLength={10} maxLength={500} rows={4}',
        "Include the steps to reproduce the issue.",
        "Textarea"
      ) +
      field(
        "screenshot",
        "Screenshot (optional)",
        'type="file" accept="image/png,image/jpeg"',
        "PNG or JPEG, up to 5 MB."
      ),
    setup: 'import {files} from "./validators"\n',
    options:
      'rules:{screenshot:files({types:["image/png","image/jpeg"],maxCount:1,maxBytes:5242880,messages:{type:"Choose a PNG or JPEG image.",size:"Choose an image up to 5 MB."}})},',
    height: 570,
    action: "Submit report",
    success: "Report validated. No file was uploaded.",
  }),
  "form-contact": form({
    title: "Contact form with native constraints",
    heading: "Contact us",
    intro: "Ask a question or share feedback.",
    fields:
      fullName +
      email +
      field(
        "message",
        "Message",
        'required minLength={10} maxLength={500} rows={4} placeholder="How can we help?"',
        "Use 10 to 500 characters.",
        "Textarea"
      ),
    action: "Send message",
    success: "Message validated locally.",
    height: 540,
  }),
  "form-registration": form({
    title: "Registration with password confirmation",
    heading: "Create an account",
    intro: "Use your email and a new password.",
    fields:
      email +
      field(
        "password",
        "Password",
        'type="password" autoComplete="new-password" required minLength={8} maxLength={72}',
        "Use 8 to 72 characters, including a number."
      ) +
      field(
        "confirm",
        "Confirm password",
        'type="password" autoComplete="new-password" required'
      ) +
      field(
        "terms",
        "I agree to the terms and conditions.",
        'required data-required="Accept the terms to continue."',
        "",
        "Checkbox"
      ),
    mode: "blur",
    setup: 'import {pattern,matchesField} from "./validators"\n',
    options:
      'rules:{password:pattern(/[0-9]/,"Include a number in your password."),confirm:matchesField("password","Passwords must match.")},',
    action: "Create account",
    success: "Account details validated locally.",
    height: 565,
  }),
  "form-profile": form({
    title: "Profile settings with live display name",
    heading: "Edit profile",
    intro: "Choose how others see you.",
    fields:
      field(
        "displayName",
        "Display name",
        'value={form.values.displayName} onChange={(event)=>form.setValue("displayName",event.target.value)} required minLength={2} maxLength={32} placeholder="Alex Morgan"',
        'Preview · {form.values.displayName || "Anonymous"}'
      ) +
      field(
        "bio",
        "Bio",
        'maxLength={160} placeholder="A little about you…" rows={3}',
        "Up to 160 characters.",
        "Textarea"
      ),
    vueFields:
      field(
        "displayName",
        "Display name",
        'v-model="form.values.displayName" required minLength={2} maxLength={32} placeholder="Alex Morgan"',
        'Preview · {{form.values.displayName || "Anonymous"}}'
      ) +
      field(
        "bio",
        "Bio",
        'v-model="form.values.bio" maxLength={160} placeholder="A little about you…" rows={3}',
        "Up to 160 characters.",
        "Textarea"
      ),
    options: 'initialValues:{displayName:"",bio:""},',
    mode: "input",
    action: "Save changes",
    height: 460,
    success: "Profile validated locally.",
  }),
  "form-invites": form({
    title: "Dynamic team invitations",
    css: `.invite-entry { display: grid; grid-template-columns: minmax(0,1fr) auto; gap: .5rem; align-items:start }
     .invite-entry > button {margin-top: 1.7rem}`,
    heading: "Invite teammates",
    intro: "Add up to five email addresses.",
    fields: `{form.values.emails.map((address,i)=><div className="invite-entry" key={i}><Field><FieldLabel htmlFor={uid+'-'+i}>Email {i+1}</FieldLabel>
    <Input id={uid+'-'+i} aria-describedby={uid+'-error-'+i} name={"emails."+i} value={address} onChange={(e)=>form.setValue("emails."+i,e.target.value)} type="email" placeholder="name@example.com" required/>
    <FieldError id={uid+'-error-'+i}/></Field>
    <Button size="icon" variant="outline" aria-label={"Remove email "+(i+1)} disabled={form.values.emails.length===1} onClick={()=>rows.remove(i)}>${icon("X")}</Button></div>)}
    <Button variant="outline" size="sm" style="justify-self:start" disabled={form.values.emails.length>=5} onClick={()=>rows.append("")}>${icon()}Add email</Button>`,
    vueFields: `<div class="invite-entry" v-for="(address,i) in form.values.emails" :key="i"><Field><FieldLabel :for="uid+'-'+i">Email {{i+1}}</FieldLabel>
    <Input :id="uid+'-'+i" :aria-describedby="uid+'-error-'+i" :name="'emails.'+i" v-model="form.values.emails[i]" type="email" placeholder="name@example.com" required/>
    <FieldError :id="uid+'-error-'+i"/></Field>
    <Button size="icon" variant="outline" :aria-label="'Remove email '+(i+1)" :disabled="form.values.emails.length===1" @click="rows.remove(i)">${icon("X")}</Button></div>
    <Button variant="outline" size="sm" style="justify-self:start" :disabled="form.values.emails.length>=5" @click="rows.append('')">${icon()}Add email</Button>`,
    setup: 'import {useFieldArray} from "./field-array"\n',
    options: 'initialValues:{emails:[""]},',
    reactSetup: 'const rows=useFieldArray(form,"emails")',
    vueSetup: 'const rows=useFieldArray(form,"emails")',
    rule: `const addresses=Array.from(data.values(),v=>String(v).toLowerCase())
    if(addresses.filter(v=>v===field.value.toLowerCase()).length>1)return "This email is already in the list."`,
    action: "Send invites",
    height: 470,
    success: "Invitations validated. No emails were sent.",
  }),
  "form-onboarding": form({
    title: "Multi-step onboarding with conditional fields",
    heading: "Set up a workspace",
    intro: "Step 1 of 2",
    fields:
      '<FieldSet data-account=""><FieldLegend>Account details</FieldLegend>' +
      fullName +
      field(
        "type",
        "Account type",
        'placeholder="Select a type" items={types} required',
        "",
        "Select"
      ) +
      '<div data-business="" hidden>' +
      field(
        "company",
        "Company name",
        'required disabled placeholder="Acme Inc."'
      ) +
      "</div></FieldSet>" +
      '<FieldSet data-site="" hidden disabled><FieldLegend>Team details</FieldLegend>' +
      field(
        "site",
        "Website",
        'type="url" required placeholder="https://example.com"'
      ) +
      field(
        "seats",
        "Team size",
        'type="number" required min={1} max={100} step={1} placeholder="5"',
        "Choose 1 to 100 seats."
      ) +
      "</FieldSet>",
    setup:
      'const types=[{value:"personal",label:"Personal"},{value:"business",label:"Business"}]',
    before: '<Button variant="outline" data-back="" hidden>Back</Button>',
    logic: `const account=form.querySelector<HTMLFieldSetElement>("[data-account]")!
    const site=form.querySelector<HTMLFieldSetElement>("[data-site]")!
    const back=form.querySelector<HTMLButtonElement>("[data-back]")!
    const business=form.querySelector<HTMLElement>("[data-business]")!
    function toggleCompany(){
      const show=new FormData(form).get("type")==="business"
      business.hidden=!show
      business.querySelector("input")!.disabled=!show
    }
    function step(second:boolean){
      account.hidden=second
      site.hidden=site.disabled=!second
      back.hidden=!second
      form.querySelector("header p")!.textContent=second?"Step 2 of 2":"Step 1 of 2"
      form.querySelector('[type=submit]')!.textContent=second?"Finish":"Continue"
      form.querySelector('output')!.textContent=""
      ;(second?site:account).querySelector('input')!.focus()
    }
    form.addEventListener("input",toggleCompany,{signal})
    back.addEventListener("click",()=>step(false),{signal})
    form.addEventListener("reset",()=>queueMicrotask(()=>{ step(false);business.hidden=true;business.querySelector('input')!.disabled=true }),{signal})`,
    submit: `if(site.disabled){step(true);return ""}
    form.dispatchEvent(new CustomEvent("pureui:submit",{detail:data,bubbles:true}))
    return "Both steps validated locally."`,
    height: 550,
    action: "Continue",
    success: "",
  }),
  "form-account": form({
    title: "Async validation and server errors",
    heading: "Reserve a username",
    intro: "This demo checks availability locally.",
    fields:
      username +
      email +
      "<FieldDescription>Try “alex” or “taken@example.com” to see an error.</FieldDescription>",
    setup: `// Local stand-in for a server. Replace this function with a request to your own endpoint.
    async function checkAccount(data:FormData,signal:AbortSignal){
      await new Promise<void>((resolve,reject)=>{
        const id=setTimeout(resolve,550)
        signal.addEventListener("abort",()=>{clearTimeout(id);reject(signal.reason)},{once:true})
      })
      const problems:Problems={}
      if(String(data.get("username")).toLowerCase()==="alex")problems.username="That username is taken."
      if(String(data.get("email")).toLowerCase()==="taken@example.com")problems.email="This email is already registered."
      return problems
    }`,
    mode: "blur",
    rule: 'if(field.name==="username" && ["admin","support"].includes(field.value.toLowerCase()))return "This username is reserved."',
    submit: "return checkAccount(data,signal)",
    action: "Check availability",
    height: 465,
    success: "Available in this demo.",
  }),
  "form-checkout": form({
    title: "Checkout with an external validation adapter",
    heading: "Shipping address",
    intro: "Check your delivery details before payment.",
    fields:
      fullName +
      field(
        "street",
        "Street address",
        'autoComplete="address-line1" required placeholder="10 Market Street"'
      ) +
      field(
        "city",
        "City",
        'autoComplete="address-level2" required placeholder="San Francisco"'
      ) +
      field(
        "postal",
        "US ZIP code",
        'autoComplete="postal-code" inputMode="numeric" pattern="[0-9]{5}" required title="Enter five digits." placeholder="94105"'
      ),
    setup: `// Adapter contract for a schema or service. Map validation issues to field names here.
    function validateAddress(values:Record<string,unknown>):Problems{
      const issues:Problems={}
      if(values.postal==="00000")issues.postal="Choose a deliverable ZIP code."
      return issues
    }`,
    options: "schema:validateAddress,",
    mode: "blur",
    height: 566,
    action: "Review order",
    success: "Shipping details validated. No order was placed.",
  }),
}
export { formBlocks }

// API demos share the form layout and export pipeline without adding entries to Blocks.
export const formDemos = {
  "create-form": form({
    core: true,
    vueSetup:
      "function attach(node:unknown){ form.ref(node as HTMLFormElement | null) }",
    title: "Native form controller",
    heading: "Join the newsletter",
    intro: "Enter an address to test native email validation.",
    fields: email,
    mode: "blur",
    action: "Check email",
    success: "Valid email. Nothing was sent.",
    height: 326,
  }),
  "schema-adapter": form({
    title: "Map a schema error to a field",
    heading: "Workspace name",
    intro: "Choose a name for your team.",
    fields: field(
      "workspace",
      "Name",
      'required placeholder="Design studio"',
      "The name PureUI is reserved."
    ),
    setup: `import {standardSchema} from "./schema-adapter"
   // This local schema illustrates the Standard Schema validation contract.
   const workspaceSchema = {
     "~standard": {
       validate(value: unknown) {
         const {workspace} = value as {workspace:string}
         if(workspace.trim().toLowerCase()==="pureui")
           return {issues:[{path:["workspace"],message:"This name is reserved."}]}
         return {value,issues:undefined}
       }
     }
   }`,
    options: "schema:standardSchema(workspaceSchema),",
    mode: "blur",
    action: "Check name",
    success: "Name accepted locally.",
    height: 350,
  }),
  "form-persistence": form({
    title: "Save a session draft",
    heading: "Draft note",
    intro: "This note stays in this browser tab. Reset clears it.",
    fields: field(
      "note",
      "Note",
      'required rows={3} minLength={5} placeholder="Write a short note…"',
      "Saved automatically after a short pause.",
      "Textarea"
    ),
    options: 'initialValues:{note:""},',
    setup: `import {persistForm} from "./form-persistence"
   import {type FormController} from "./form-validation"
   function restoreDraft(form:FormController<{note:string}>){
      const draft=persistForm(form,{key:"pureui:demo:note",fields:["note"],storage:sessionStorage})
      draft.restore()
      return draft.dispose
   }`,
    reactSetup: "React.useEffect(()=>restoreDraft(form),[form])",
    vueSetup:
      'import {onMounted,onUnmounted} from "vue"\nlet dispose:(()=>void)|undefined\nonMounted(()=>{dispose=restoreDraft(form)})\nonUnmounted(()=>dispose?.())',
    action: "Validate",
    success: "Note validated locally.",
    height: 400,
  }),
}
