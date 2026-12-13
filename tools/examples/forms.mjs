import { otpGroups } from "../families.mjs"
import {
  border,
  button,
  col,
  demo,
  field,
  flex,
  formLogic,
  hint,
  icon,
  input,
  pad,
  repeat,
  row,
  spin,
  tag,
} from "./shared.mjs"

const fruits = ["Apple", "Banana", "Blueberry", "Grapes", "Pineapple"]
const vegetables = ["Carrot", "Broccoli", "Spinach"]
function select(
  attrs = "",
  items = fruits.map((label) => ({ label, value: label.toLowerCase() })),
  placeholder = "Select a fruit"
) {
  return demo(
    '<Select aria-label="Produce" placeholder="' +
      placeholder +
      '" items={items} ' +
      attrs +
      "/>",
    "",
    400,
    "const items=" + JSON.stringify(items)
  )
}
const options = (labels) =>
  labels.map((label) => "<option>" + label + "</option>").join("")
const opts = options(fruits)
const statuses = options(["Todo", "In Progress", "Done", "Cancelled"])
const label = (title, body) =>
  '<Label style="' + field + '">' + title + body + "</Label>"
const choice = (name, attr = "") =>
  '<Label style="' +
  flex +
  '"><input type="radio" name="plan" value="' +
  name +
  '" ' +
  attr +
  "/>" +
  name +
  "</Label>"
const choices = choice("Free", "defaultChecked") + choice("Pro")
const box = (name, attr = "") =>
  '<Label style="' + flex + '"><Checkbox ' + attr + "/>" + name + "</Label>"
const sw = (name, attr = "") =>
  '<Label style="' + flex + '"><Switch ' + attr + "/>" + name + "</Label>"
const checkRow = box("Accept terms and conditions")
const textInput = '<Input type="email" placeholder="Email" aria-label="Email"/>'
const form = (body, submit) =>
  demo(
    '<form style="' +
      field +
      '">' +
      body +
      '<Button type="submit">' +
      submit +
      "</Button><output/></form>",
    formLogic
  )
const slider = '<Slider aria-label="Volume" defaultValue={40}/>'
const otp = (attrs = "") =>
  "<InputOTP " + attrs + ' aria-label="Verification code"/>'
const message =
  '<Textarea placeholder="Type your message here." aria-label="Message"/>'
const ig = (body) =>
  '<InputGroup style="width:min(100%,22rem)">' + body + "</InputGroup>"
const basic = '<Input aria-label="Search" placeholder="Search…"/>'
const money = '<Input type="number" aria-label="Amount" placeholder="0.00"/>'
const invalid = "<FieldError>Please choose a valid option.</FieldError>"
const controlDemo = (tag) =>
  demo(
    col(tag, '<output aria-live="polite">Ready</output>'),
    'root.addEventListener("input",e=>{root.querySelector("output")!.value=(e.target as HTMLInputElement).value},{signal})'
  )
export default {
  select: {
    "align-item": select('alignItemWithTrigger={false} label="Fruits"'),
    groups: select(
      "",
      [
        ...fruits
          .slice(0, 3)
          .map((label) => ({ label, value: label, group: "Fruits" })),
        ...vegetables.map((label) => ({
          label,
          value: label,
          group: "Vegetables",
        })),
      ],
      "Select produce"
    ),
    scrollable: select(
      "",
      Array.from({ length: 40 }, (_, i) => ({
        label: "Time zone " + (i + 1),
        value: String(i + 1),
      })),
      "Choose a time zone"
    ),
    disabled: select("disabled"),
    invalid: select('aria-invalid="true"'),
    autocomplete: demo(
      col(
        input("Filter fruits"),
        '<Select items={items} placeholder="Choose a fruit" aria-label="Fruit"/>'
      ),
      'root.querySelector("input")!.addEventListener("input",e=>{const query=(e.target as HTMLInputElement).value.toLowerCase();root.querySelectorAll<HTMLElement>(\'[role="option"]\').forEach(item=>{item.hidden=!item.textContent?.toLowerCase().includes(query)})},{signal})',
      420,
      "const items=" +
        JSON.stringify(fruits.map((label) => ({ label, value: label })))
    ),
  },
  "native-select": {
    groups:
      '<NativeSelect aria-label="Produce"><optgroup label="Fruit">' +
      opts +
      '</optgroup><optgroup label="Vegetables">' +
      options(vegetables) +
      "</optgroup></NativeSelect>",
    disabled:
      '<NativeSelect disabled aria-label="Status">' +
      statuses +
      "</NativeSelect>",
    invalid: col(
      '<NativeSelect aria-label="Status" aria-invalid="true"><option value="">Select status</option>' +
        statuses +
        "</NativeSelect>",
      invalid
    ),
  },
  checkbox: {
    basic: checkRow,
    invalid: col(
      box("I accept the policy", 'aria-invalid="true" required'),
      invalid
    ),
    description: col(
      checkRow,
      hint("By clicking this checkbox, you agree to the terms.")
    ),
    disabled: box("Enable notifications", "disabled"),
    group:
      '<FieldSet style="' +
      field +
      ";" +
      pad +
      '"><FieldLegend>Notifications</FieldLegend>' +
      box("Email", 'name="email"') +
      box("Push notifications", 'name="push"') +
      box("SMS", 'name="sms"') +
      "</FieldSet>",
    table:
      '<table style="border-spacing:16px"><thead><tr><th>Selected</th><th>Name</th></tr></thead><tbody>' +
      ["Alex", "Sam", "Noah"]
        .map(
          (n) =>
            '<tr><td><Checkbox aria-label="Select ' +
            n +
            '"/></td><td>' +
            n +
            "</td></tr>"
        )
        .join("") +
      "</tbody></table>",
  },
  switch: {
    description: col(
      sw("Airplane Mode"),
      hint("Disable all wireless connections.")
    ),
    "choice-card":
      '<Label style="' +
      flex +
      ";justify-content:space-between;" +
      pad +
      '"><span>Marketing emails<br/>' +
      hint("Receive product news") +
      "</span><Switch/></Label>",
    disabled: sw("Notifications", "disabled"),
    invalid: sw("Required setting", 'aria-invalid="true" required'),
    sizes: row(
      '<Switch aria-label="Small" size="sm"/>',
      '<Switch aria-label="Default"/>'
    ),
  },
  "radio-group": {
    fields: col(
      '<RadioGroup aria-label="Plan">' + choices + "</RadioGroup>",
      input("Team name")
    ),
    description:
      '<RadioGroup aria-label="Plan">' +
      choice("Monthly") +
      hint("Pay every month") +
      choice("Yearly") +
      hint("Save 20% each year") +
      "</RadioGroup>",
    "choice-card":
      '<RadioGroup aria-label="Plan">' +
      choices.replaceAll('style="', 'style="' + pad + ";") +
      "</RadioGroup>",
    fieldset:
      '<FieldSet style="' +
      pad +
      '"><FieldLegend>Choose a plan</FieldLegend><RadioGroup>' +
      choices +
      "</RadioGroup></FieldSet>",
    disabled:
      '<RadioGroup aria-label="Plan">' +
      choice("Free") +
      choice("Enterprise", "disabled") +
      "</RadioGroup>",
    invalid:
      '<RadioGroup aria-label="Plan">' +
      choice("Free", 'aria-invalid="true" required') +
      choice("Pro", 'aria-invalid="true"') +
      invalid +
      "</RadioGroup>",
  },
  label: {
    "field-demo": col(
      '<Label htmlFor="username">Username</Label>',
      input("Username", 'id="username"')
    ),
  },
  "field-error": {
    custom:
      "<FieldError>Choose a password with at least one number.</FieldError>",
  },
  "field-group": {
    nested:
      '<FieldGroup><Field><FieldLabel htmlFor="given">First name</FieldLabel><Input id="given"/></Field><Field><FieldLabel htmlFor="family">Last name</FieldLabel><Input id="family"/></Field></FieldGroup>',
  },
  "field-label": {
    required:
      '<Field><FieldLabel htmlFor="required">Name (required)</FieldLabel><Input id="required" required/></Field>',
  },
  "field-description": {
    hint: "<FieldDescription>Use your work email.</FieldDescription>",
  },
  "field-legend": {
    compact:
      "<FieldSet><FieldLegend>Preferences</FieldLegend><FieldLabel><Checkbox/> Send weekly updates</FieldLabel></FieldSet>",
  },
  "field-set": {
    disabled:
      '<FieldSet disabled><FieldLegend>Shipping</FieldLegend><Field><Label htmlFor="city">City</Label><Input id="city" placeholder="London"/></Field></FieldSet>',
  },
  field: {
    validation:
      '<Field><FieldLabel htmlFor="field-email">Email</FieldLabel><Input id="field-email" type="email" placeholder="name@example.com" aria-invalid="true" aria-describedby="field-email-error"/><FieldError id="field-email-error">Enter a valid email address.</FieldError></Field>',
    input:
      '<Field style="' +
      field +
      '"><Label htmlFor="name">Name</Label><Input id="name" placeholder="Alex Morgan"/><p>Your public display name.</p></Field>',
    textarea:
      '<Field style="' +
      field +
      '"><Label htmlFor="note">Note</Label><Textarea id="note" rows={3}/></Field>',
    select:
      '<Field style="' +
      field +
      '"><Label htmlFor="status">Status</Label><NativeSelect id="status">' +
      statuses +
      "</NativeSelect></Field>",
    slider:
      '<Field style="' +
      field +
      '"><Label htmlFor="volume">Volume</Label><Slider id="volume"/></Field>',
    fieldset:
      '<FieldSet style="' +
      field +
      ";" +
      pad +
      '"><FieldLegend>Shipping address</FieldLegend><Field><Label htmlFor="street">Street</Label><Input id="street"/></Field><Field><Label htmlFor="city">City</Label><Input id="city"/></Field></FieldSet>',
    checkbox:
      '<Field orientation="horizontal"><Checkbox id="accept"/><Label htmlFor="accept">Accept terms</Label></Field>',
    radio: "<Field>" + choices + "</Field>",
    switch:
      '<Field orientation="horizontal"><Label htmlFor="wifi">Wi-Fi</Label><Switch id="wifi"/></Field>',
    "choice-card":
      '<Field style="' +
      pad +
      '">' +
      choice("Free plan", "defaultChecked") +
      "<p>For personal projects.</p></Field>",
    group: col(
      '<Field><Label htmlFor="given">First name</Label><Input id="given"/></Field>',
      '<Field><Label htmlFor="family">Last name</Label><Input id="family"/></Field>'
    ),
    responsive:
      '<Field orientation="responsive"><Label htmlFor="full">Full name</Label><Input id="full" placeholder="Taylor Brown"/></Field>',
  },
  input: {
    basic: col(textInput),
    field: label("Email", textInput + hint("We’ll never share your email.")),
    fieldgroup: col(
      label("Name", '<Input placeholder="Name"/>'),
      label("Email", textInput)
    ),
    disabled: col(
      '<Input disabled placeholder="Disabled input" aria-label="Disabled input"/>'
    ),
    invalid: col(
      '<Input aria-label="Email" aria-invalid="true" type="email" placeholder="Enter your email"/>',
      hint("Enter a valid email address.")
    ),
    file: label("Upload picture", '<Input type="file" accept="image/*"/>'),
    inline: row(
      '<Input style="width:12rem" placeholder="Email" aria-label="Email"/>',
      button("Subscribe")
    ),
    grid:
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">' +
      label("First", "<Input/>") +
      label("Last", "<Input/>") +
      "</div>",
    required: form(
      label("Email *", '<Input type="email" required/>'),
      "Continue"
    ),
    badge: label(
      row("Username", tag("Beta")),
      '<Input placeholder="Username"/>'
    ),
    "input-group": row(
      "<span>@</span>",
      '<Input style="width:12rem" aria-label="Handle"/>'
    ),
    "button-group":
      '<div style="display:grid;gap:6px;max-width:100%"><Label htmlFor="group-search">Search</Label><ButtonGroup aria-label="Search"><Input id="group-search" placeholder="Type to search..."/><Button variant="outline">Search</Button></ButtonGroup></div>',
    form: form(
      label(
        "Email",
        '<Input name="email" type="email" required placeholder="you@example.com"/>'
      ),
      "Subscribe"
    ),
  },
  textarea: {
    field: label(
      "Message",
      message + hint("Your message will be sent to support.")
    ),
    disabled: col(
      '<Textarea disabled aria-label="Message" placeholder="Type here…"/>'
    ),
    invalid: label(
      "Message",
      '<Textarea required aria-invalid="true"/>' +
        "<FieldError>Message is required.</FieldError>"
    ),
    button: form(message, "Send message"),
  },
  "input-group": {
    basic: ig(input("Search projects…") + icon()),
    "button-group":
      '<ButtonGroup aria-label="Website"><span>https://</span><InputGroup><input aria-label="Domain"/>' +
      icon("Link") +
      "</InputGroup><span>.com</span></ButtonGroup>",
    "in-card": demo(
      '<form style="' +
        field +
        ";" +
        pad +
        '"><strong>Subscribe</strong>' +
        ig(
          input("Email address", 'type="email" required') +
            '<Button type="submit">Join</Button>'
        ) +
        "<output/></form>",
      formLogic
    ),
    label: col(
      '<Label htmlFor="domain">Website</Label>',
      ig("<span>https://</span>" + input("example.com", 'id="domain"'))
    ),
    "textarea-examples": col(
      ig('<Textarea aria-label="Comments" placeholder="Leave a comment"/>'),
      ig(
        '<Textarea aria-label="Question" placeholder="Ask a question"/>' +
          icon()
      )
    ),
    tooltip: ig(
      input("Password", 'type="password"') +
        '<span title="Use 12 or more characters">ⓘ</span>'
    ),
    "with-addons": ig("<span>€</span>" + money + "<span>EUR</span>"),
    "with-buttons": demo(
      ig(input("Find files") + button("Clear")),
      'root.querySelector("button")!.addEventListener("click",()=>{const field=root.querySelector("input")!;field.value="";field.focus()},{signal})'
    ),
    "with-kbd": ig(input("Quick search") + "<Kbd>⌘ K</Kbd>"),
    "with-tooltip": ig(
      input("Workspace URL") +
        '<Button variant="ghost" type="button" title="Use a unique workspace name">?</Button>'
    ),
    "inline-start": ig('<span data-align="inline-start">$</span>' + money),
    "inline-end": ig(money + '<span data-align="inline-end">USD</span>'),
    "block-start": ig(
      '<span data-align="block-start">Article title</span>' + basic
    ),
    "block-end": ig(
      basic + '<span data-align="block-end">Press Enter to search</span>'
    ),
    icon: ig(icon("Search") + basic),
    text: ig(
      '<span>https://</span><Input aria-label="Domain" placeholder="example.com"/><span>.com</span>'
    ),
    button: demo(
      ig(basic + button("Clear")),
      'root.querySelector("button")!.addEventListener("click",()=>{const el=root.querySelector("input")!;el.value="";el.focus()},{signal})'
    ),
    kbd: ig(basic + "<Kbd>⌘ K</Kbd>"),
    dropdown: ig(
      '<NativeSelect aria-label="Scope"><option>All</option><option>Files</option></NativeSelect>' +
        basic
    ),
    spinner: ig(basic + spin),
    textarea: ig(
      '<Textarea aria-label="Prompt" placeholder="Ask anything…"/><span data-align="block-end">Send ↗</span>'
    ),
    custom: ig(
      '<input type="color" aria-label="Accent" defaultValue="#2563eb"/><span>Accent</span>'
    ),
  },
  "input-otp": {
    pattern: label("Numbers only", otp("length={5}")),
    separator: otpGroups,
    disabled: otp("disabled"),
    controlled: controlDemo(otp()),
    invalid: col(otp('aria-invalid="true"'), invalid),
    "four-digits": otp("length={4}"),
    alphanumeric: otp("alphanumeric"),
    form: form(otp('name="code" required'), "Verify"),
  },
  slider: {
    range: demo(
      col(
        '<Slider aria-label="Minimum" defaultValue={20}/>',
        '<Slider aria-label="Maximum" defaultValue={80}/>',
        "<output>20 – 80</output>"
      ),
      'root.addEventListener("input",()=>{const values=Array.from(root.querySelectorAll("input"),i=>i.valueAsNumber).sort((a,b)=>a-b);root.querySelector("output")!.value=values.join(" – ")},{signal})'
    ),
    multiple: col(
      ...[25, 50, 75].map((v, i) =>
        label(
          ["Bass", "Mid", "Treble"][i],
          "<Slider defaultValue={" + v + "}/>"
        )
      )
    ),
    vertical:
      '<div style="height:180px;display:grid;place-items:center"><Slider aria-label="Vertical volume" style="width:150px;transform:rotate(-90deg)"/></div>',
    controlled: controlDemo(slider),
    disabled: col('<Slider disabled aria-label="Volume"/>'),
  },
}
