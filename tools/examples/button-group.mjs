import { icon } from "./shared.mjs"

const plus = icon()
const down = icon("ChevronDown")
const separator = '<span role="separator" aria-orientation="vertical"></span>'
const group = (name, children, attrs = "") =>
  '<ButtonGroup aria-label="' +
  name +
  '" ' +
  attrs +
  ">" +
  children +
  "</ButtonGroup>"
const iconButton = (name, glyph, size = "icon", variant = "outline") =>
  '<Button variant="' +
  variant +
  '" size="' +
  size +
  '" aria-label="' +
  name +
  '">' +
  glyph +
  "</Button>"

function popup(name, label, action, content, height) {
  function render(vue) {
    if (name === "DropdownMenu")
      return group(
        label,
        '<Button variant="outline">' +
          action +
          '</Button><DropdownMenu><DropdownMenuTrigger size="icon" aria-label="' +
          label +
          '">' +
          down +
          "</DropdownMenuTrigger>" +
          content +
          "</DropdownMenu>",
        'data-align="end"'
      )
    const trigger = vue
      ? "><template #trigger>" + down + "</template>"
      : " trigger={" + down + "}>"
    return group(
      label,
      '<Button variant="outline">' +
        action +
        "</Button><" +
        name +
        ' size="icon" aria-label="' +
        label +
        '"' +
        trigger +
        content +
        "</" +
        name +
        ">",
      'data-align="end"'
    )
  }
  return { body: render(false), vue: render(true), height }
}

const conversation = [
  ["Mute Conversation", "VolumeX"],
  ["Mark as Read", "Check"],
  ["Report Conversation", "TriangleAlert"],
  ["Block User", "UserRoundX"],
  ["Share Conversation", "Share"],
  ["Copy Conversation", "Copy"],
  ["Delete Conversation", "Trash2"],
]
  .map(([label, path]) => {
    const danger = label.startsWith("Delete")
    return (
      (danger ? "<hr/>" : "") +
      "<DropdownMenuItem" +
      (danger
        ? ' style="color:var(--destructive,light-dark(#dc2626,#ff6467))"'
        : "") +
      ">" +
      icon(path) +
      label +
      "</DropdownMenuItem>"
    )
  })
  .join("")

function message(rounded) {
  const voice = icon("AudioLines")
  return {
    body: group(
      "Message composer",
      group("Attachments", iconButton("Add attachment", plus)) +
        group(
          "Message",
          '<InputGroup style="padding-inline-end:4px"><input aria-label="Message" placeholder="Send a message..." /><Button title="Voice Mode" aria-label="Voice Mode" aria-pressed="false" variant="ghost" size="icon-xs" style="padding:0">' +
            voice +
            "</Button></InputGroup>"
        ),
      'className="' +
        (rounded ? "message-controls rounded-composer" : "message-controls") +
        '"'
    ),
    css:
      (rounded ? ".rounded-composer { --radius: 9999px; }" : "") +
      " .message-controls button[aria-pressed=true] {background:light-dark(#ffedd5,#7c2d12);color:light-dark(#c2410c,#ffedd5)}",
    logic: `const voice = root.querySelector<HTMLButtonElement>("[aria-pressed]")!
    const input = root.querySelector("input")!
    voice.addEventListener("click",()=>{
      const active=voice.getAttribute("aria-pressed") !== "true"
      voice.setAttribute("aria-pressed", String(active))
      input.disabled=active
      input.placeholder=active?"Record and send audio...":"Send a message..."
    },{signal})`,
  }
}

const currency = (vue) =>
  group(
    "Transfer",
    group(
      "Amount",
      '<Select aria-label="Currency" items={currencies} alignItemWithTrigger={false} style="width:5.75rem;flex-shrink:0;font-family:monospace" ' +
        (vue ? "modelValue" : "defaultValue") +
        '="USD"/>' +
        '<Input aria-label="Amount" placeholder="10.00" inputMode="decimal" style="width:9rem"/>'
    ) + group("Actions", iconButton("Send", icon("ArrowRight")))
  )

export default {
  "button-group": {
    orientation: group(
      "Media controls",
      iconButton("Increase", plus) + iconButton("Decrease", icon("Minus")),
      'orientation="vertical"'
    ),
    size:
      '<div style="display:grid;justify-items:start;gap:32px">' +
      [
        ["sm", "Small"],
        ["default", "Default"],
        ["lg", "Large"],
      ]
        .map(([size, label]) =>
          group(
            label + " actions",
            [label, "Button", "Group"]
              .map(
                (text) =>
                  '<Button size="' +
                  size +
                  '" variant="outline">' +
                  text +
                  "</Button>"
              )
              .join("") +
              iconButton(
                "Add",
                plus,
                size === "default" ? "icon" : "icon-" + size
              )
          )
        )
        .join("") +
      "</div>",
    nested: message(false),
    separator: group(
      "Clipboard",
      '<Button variant="secondary" size="sm">Copy</Button>' +
        separator +
        '<Button variant="secondary" size="sm">Paste</Button>'
    ),
    split: group(
      "Actions",
      '<Button variant="secondary">Button</Button>' +
        separator +
        iconButton("Add", plus, "icon", "secondary")
    ),
    input: group(
      "Search",
      '<Input placeholder="Search..." aria-label="Search"/>' +
        iconButton("Search", icon("Search"))
    ),
    "input-group": message(true),
    dropdown: {
      ...popup(
        "DropdownMenu",
        "Conversation options",
        "Follow",
        conversation,
        520
      ),
      css: '[aria-label="Conversation options"] > [role=menu] {width:13rem}',
    },
    select: {
      setup:
        'const currencies = [{value:"USD",label:"$ USD"},{value:"EUR",label:"€ EUR"},{value:"GBP",label:"£ GBP"},{value:"JPY",label:"¥ JPY"}]',
      body: currency(false),
      vue: currency(true),
      height: 360,
    },
    popover: popup(
      "Popover",
      "Open popover",
      icon("Bot") + "Copilot",
      '<strong>Start a new task with Copilot</strong><p>Describe your task in natural language.</p><Textarea aria-label="Task description" placeholder="I need to..." style="margin-block:12px;resize:none"/><p>Copilot will open a pull request for review.</p>',
      540
    ),
  },
}
