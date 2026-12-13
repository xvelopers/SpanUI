import { menuChoices, submenu as dropdownSubmenu } from "../families.mjs"
import {
  avatar,
  button,
  check,
  demo,
  feedback,
  formLogic,
  icon,
  input,
  menu,
  pad,
  repeat,
  row,
} from "./shared.mjs"

const dismiss =
  '<form method="dialog"><footer><Button variant="outline" type="submit" value="cancel">Cancel</Button><Button type="submit" value="confirm">Continue</Button></footer></form>'
const alert = (attrs = "", before = "", act = dismiss) =>
  '<AlertDialog trigger="Show dialog" title="Are you absolutely sure?" description="This operation cannot be undone." ' +
  attrs +
  ">" +
  before +
  act +
  "</AlertDialog>"
const compact = 'root.querySelector("dialog")!.style.width="18rem"'
const hide =
  'root.querySelector<HTMLButtonElement>("dialog .close")!.style.display="none"'
const scroll = repeat(
  8,
  (i) =>
    "<p>Section " +
    (i + 1) +
    " · Review your preferences before saving changes.</p>"
)
const dialog = (body = dismiss) =>
  '<Dialog trigger="Open dialog" title="Edit profile">' + body + "</Dialog>"
const drawer = (body = dismiss, side = "bottom") =>
  '<Drawer trigger="Open ' +
  side +
  '" title="Daily goal" side="' +
  side +
  '">' +
  body +
  "</Drawer>"
const sheet = (side) =>
  '<Sheet trigger="' +
  side +
  '" title="Account settings" side="' +
  side +
  '">' +
  dismiss +
  "</Sheet>"
const sides = ["top", "right", "bottom", "left"]
const placements = (name, body) =>
  demo(
    row(
      ...sides.map(
        (side) =>
          '<div data-placement="' +
          side +
          '"' +
          (name === "ContextMenu" ? ' style="width:124px"' : "") +
          "><" +
          name +
          ' trigger="' +
          side +
          '">' +
          body +
          "</" +
          name +
          "></div>"
      )
    ),
    "",
    400
  )
const action = (text, attrs = "") =>
  '<button type="button" role="menuitem" ' + attrs + ">" + text + "</button>"
const actions = action("Profile") + action("Billing") + action("Settings")
const shortcuts = action("Copy <Kbd>⌘ C</Kbd>") + action("Paste <Kbd>⌘ V</Kbd>")
const submenu =
  '<details><summary style="padding:6px;cursor:pointer">Invite users</summary>' +
  action("Email") +
  action("Message") +
  "</details>"
const checks = (type, icons = false) =>
  ["Status bar", "Activity bar", "Panel"]
    .map(
      (n, i) =>
        '<Label style="display:block;padding:5px">' +
        (type === "radio" ? '<input type="radio" name="layout"' : "<Checkbox") +
        (i === 0 ? " defaultChecked" : "") +
        "/>" +
        (icons ? check : "") +
        " " +
        n +
        "</Label>"
    )
    .join("")
const icons = action(icon() + " New file") + action(check + " Complete")
const danger = action("Delete", 'style="color:light-dark(#dc2626,#ff6467)"')
const grouped =
  "<strong>Account</strong>" + actions + "<hr/>" + action("Sign out")
function menus(name, trigger) {
  const wrap = (content) =>
    demo(
      (name === "DropdownMenu"
        ? "<DropdownMenu><DropdownMenuTrigger>" +
          trigger +
          "</DropdownMenuTrigger><DropdownMenuContent>" +
          content
            .replace(submenu, dropdownSubmenu)
            .replaceAll("<hr/>", "<DropdownMenuSeparator/>")
            .replaceAll(/<(\/?)strong>/g, "<$1DropdownMenuLabel>")
            .replaceAll(/<(\/?)Kbd>/g, "<$1DropdownMenuShortcut>")
            .replaceAll(
              '<button type="button" role="menuitem"',
              "<DropdownMenuItem"
            )
            .replaceAll("</button>", "</DropdownMenuItem>") +
          "</DropdownMenuContent>"
        : "<" + name + ' trigger="' + trigger + '">' + content) +
        "</" +
        name +
        "><output/>",
      feedback(),
      360
    )
  return {
    basic: wrap(actions),
    submenu: wrap(actions + submenu),
    shortcuts: wrap(shortcuts),
    groups: wrap(grouped),
    icons: wrap(icons),
    checkboxes:
      name === "DropdownMenu" ? menuChoices(false) : wrap(checks("checkbox")),
    destructive: wrap(action("Edit") + danger),
    ...(name === "ContextMenu"
      ? { radio: wrap(checks("radio")), sides: placements(name, actions) }
      : {
          "checkboxes-icons": menuChoices(false, check),
          "radio-group": menuChoices(true),
          "radio-icons": menuChoices(true, check),
          avatar: wrap(row(avatar(), "Jane Doe") + actions),
          complex: wrap(grouped + submenu + "<hr/>" + danger),
        }),
  }
}
const bar = (content) =>
  demo(
    '<Menubar aria-label="Editor"><details><summary>View</summary><div role="menu">' +
      content +
      '</div></details><details><summary>File</summary><div role="menu">' +
      icons +
      "</div></details></Menubar>",
    "",
    330
  )
const pop = (label, content) =>
  '<Popover trigger="' + label + '">' + content + "</Popover>"
const note = "<strong>Dimensions</strong><p>Set the size of your layer.</p>"
const toast = (name, content, attr = "") =>
  "<Toast " +
  attr +
  '><Button variant="outline" type="button" data-trigger="">' +
  name +
  '</Button><div popover="manual" role="status"><span>' +
  content +
  '</span><Button variant="outline" type="button" data-dismiss="">Dismiss</Button></div></Toast>'
const openInner =
  'const inner=root.querySelector<HTMLDialogElement>("[data-inner]")!;root.querySelector("[data-open]")!.addEventListener("click",()=>inner.showModal(),{signal})'
const nested = drawer(
  '<Button variant="outline" type="button" data-open="">More settings</Button><dialog data-inner="" style="' +
    pad +
    '"><strong>More settings</strong>' +
    dismiss +
    "</dialog>" +
    dismiss
)
export default {
  "alert-dialog": {
    basic: alert(),
    small: demo(alert(), compact, 320),
    media: alert("", row(avatar("AC"), "Account removal")),
    "small-media": demo(alert("", icon()), compact, 330),
    destructive: alert(
      "",
      "",
      dismiss.replace(
        'value="confirm">Continue',
        'variant="destructive" value="confirm">Delete account'
      )
    ),
  },
  dialog: {
    "close-button": dialog(
      '<form method="dialog"><Label>Share link<Input readOnly defaultValue="https://example.com"/></Label><footer><Button variant="outline" type="submit" value="close">Close</Button></footer></form>'
    ),
    "no-close-button": demo(dialog(), hide, 300),
    "sticky-footer": demo(
      dialog(
        '<div style="max-height:120px;overflow:auto">' +
          scroll +
          "</div>" +
          dismiss
      ),
      "",
      360
    ),
    "scrollable-content": demo(dialog(scroll + dismiss), "", 360),
  },
  sheet: {
    side: demo(row(...sides.map(sheet)), "", 360),
    "no-close-button": demo(sheet("right"), hide, 300),
  },
  drawer: {
    rtl: demo('<div dir="rtl">' + drawer(dismiss, "right") + "</div>", "", 360),
    "scrollable-content": demo(
      drawer(
        '<div style="max-height:10rem;overflow:auto">' +
          scroll +
          "</div>" +
          dismiss
      ),
      "",
      400
    ),
    sides: demo(row(...sides.map((s) => drawer(dismiss, s))), "", 360),
    "swipe-handle": demo(
      drawer("<p>Drag the handle down to close.</p>" + dismiss),
      "",
      320
    ),
    nested: demo(nested, openInner, 380),
    "non-modal": demo(
      '<div style="align-self:start">' +
        input("Outside the drawer") +
        "</div>" +
        drawer(
          "<p>Interact with the page while this panel is open.</p>" + dismiss
        ).replace("<Drawer ", "<Drawer modal={false} "),
      "",
      480
    ),
    "snap-points": demo(
      drawer(
        "<Label>Height <Slider min={1} max={3} defaultValue={1} step={1}/></Label>" +
          dismiss
      ),
      'const panel=root.querySelector("dialog")!;panel.addEventListener("input",event=>{panel.style.height=(35+Number((event.target as HTMLInputElement).value)*18)+"dvh"},{signal})',
      420
    ),
    dialog: demo(
      nested
        .replace("More settings", "Open dialog")
        .replace("More settings", "Confirm changes"),
      openInner,
      400
    ),
  },
  "dropdown-menu-trigger": {
    icon:
      '<DropdownMenu><DropdownMenuTrigger size="icon" aria-label="More actions">' +
      icon() +
      "</DropdownMenuTrigger><DropdownMenuItem>New project</DropdownMenuItem></DropdownMenu>",
  },
  "dropdown-menu-item": {
    disabled:
      '<DropdownMenu trigger="Actions"><DropdownMenuItem>Edit</DropdownMenuItem><DropdownMenuItem disabled>Delete</DropdownMenuItem></DropdownMenu>',
  },
  "dropdown-menu": menus("DropdownMenu", "Open"),
  "context-menu": menus("ContextMenu", "Right click"),
  menubar: {
    checkbox: bar(checks("checkbox")),
    radio: bar(checks("radio")),
    submenu: bar(submenu),
    icons: bar(icons),
  },
  popover: {
    basic: demo(pop("Open popover", note), "", 300),
    alignments: demo(
      row(
        ...["start", "center", "end"].map(
          (v) => '<div data-align="' + v + '">' + pop(v, note) + "</div>"
        )
      ),
      "",
      360
    ),
    form: demo(
      pop(
        "Edit dimensions",
        "<form>" +
          note +
          '<Label>Width<Input defaultValue="100%"/></Label><Label>Height<Input defaultValue="40px"/></Label><Button type="submit">Save</Button><output/></form>'
      ),
      formLogic,
      420
    ),
  },
  "hover-card": {
    sides: placements(
      "HoverCard",
      "<strong>@nextjs</strong><p>The React framework for the web.</p>"
    ),
  },
  tooltip: {
    sides: placements("Tooltip", "Add to library"),
    keyboard: '<Tooltip trigger="Save">Save changes <Kbd>⌘ S</Kbd></Tooltip>',
    disabled: demo(
      '<Tooltip trigger="Unavailable">You do not have permission</Tooltip>',
      'const trigger=root.querySelector("button")!;trigger.setAttribute("aria-disabled","true");trigger.style.opacity=".5"'
    ),
  },
  toast: {
    types: row(
      ...["Success", "Info", "Warning", "Error"].map((t, i) =>
        toast(
          t,
          '<strong style="color:' +
            ["#16a34a", "#2563eb", "#d97706", "#dc2626"][i] +
            '">' +
            t +
            "</strong> · Account update"
        )
      )
    ),
    promise: demo(
      toast("Save changes", "Saving…"),
      'const label=root.querySelector("span")!;root.querySelector("button")!.addEventListener("click",async()=>{label.textContent="Saving…";await new Promise(resolve=>setTimeout(resolve,900));if(!signal.aborted)label.textContent="Changes saved"},{signal})'
    ),
    description: toast(
      "Create event",
      "<strong>Event created</strong><p>Tomorrow at 10 AM</p>"
    ),
    position: demo(
      row(...["top", "bottom"].map((t) => toast(t, "Message at the " + t))),
      'root.querySelectorAll<HTMLElement>("[popover]").forEach((el,i)=>el.style.inset=i===0?"10px 10px auto auto":"auto 10px 10px auto")'
    ),
  },
}
