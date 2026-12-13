// Companion demos share the same source as the examples on the parent pages.
const card =
  '<Card><CardHeader><CardTitle>Project settings</CardTitle><CardDescription>Manage members and access.</CardDescription><CardAction><Button variant="link">Edit</Button></CardAction></CardHeader></Card>'
export const submenu =
  '<DropdownMenuSub><DropdownMenuSubTrigger>Invite users <DropdownMenuShortcut>›</DropdownMenuShortcut></DropdownMenuSubTrigger><DropdownMenuSubContent aria-label="Invite users"><DropdownMenuItem>Email</DropdownMenuItem><DropdownMenuItem>Message</DropdownMenuItem></DropdownMenuSubContent></DropdownMenuSub>'
const menu = (content) =>
  "<DropdownMenu><DropdownMenuTrigger>Actions</DropdownMenuTrigger><DropdownMenuContent>" +
  content +
  "</DropdownMenuContent></DropdownMenu>"
const actions = menu(
  '<DropdownMenuGroup aria-label="Account"><DropdownMenuLabel>Account</DropdownMenuLabel><DropdownMenuItem>Profile<DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut></DropdownMenuItem></DropdownMenuGroup><DropdownMenuSeparator/><DropdownMenuItem>Sign out</DropdownMenuItem>'
)
export function menuChoices(radio, icon = "") {
  const tag = radio ? "DropdownMenuRadioItem" : "DropdownMenuCheckboxItem"
  const choices = (
    radio
      ? ["Compact", "Default", "Comfortable"]
      : ["Status bar", "Activity bar", "Panel"]
  )
    .map(
      (label, i) =>
        "<" +
        tag +
        (radio ? ' value="' + label + '"' : i === 0 ? " defaultChecked" : "") +
        ">" +
        icon +
        label +
        "</" +
        tag +
        ">"
    )
    .join("")
  const body = menu(
    radio
      ? '<DropdownMenuRadioGroup aria-label="Density" defaultValue="Default">' +
          choices +
          "</DropdownMenuRadioGroup>"
      : choices
  )
  return {
    body,
    vue: body
      .replace("defaultChecked", ' :model-value="true"')
      .replace("defaultValue=", "model-value="),
    height: 310,
  }
}
const cells = (i) =>
  "<InputOTPGroup>" +
  [i, i + 1, i + 2]
    .map((n) => "<InputOTPSlot code={code} index={" + n + "}/>")
    .join("") +
  "</InputOTPGroup>"
const groups = cells(0) + "<InputOTPSeparator/>" + cells(3)
export const otpGroups = {
  client: true,
  body: "<InputOTP>{code=><>" + groups + "</>}</InputOTP>",
  vue: '<InputOTP v-slot="{code}">' + groups + "</InputOTP>",
}
const sub = menu(submenu)
export const companionDemos = {
  "card-title": card,
  "card-description": card,
  "card-action": card,
  "dropdown-menu-content": actions,
  "dropdown-menu-group": actions,
  "dropdown-menu-label": actions,
  "dropdown-menu-separator": actions,
  "dropdown-menu-shortcut": actions,
  "dropdown-menu-sub": sub,
  "dropdown-menu-sub-trigger": sub,
  "dropdown-menu-sub-content": sub,
  "dropdown-menu-checkbox-item": menuChoices(false),
  "dropdown-menu-radio-group": menuChoices(true),
  "dropdown-menu-radio-item": menuChoices(true),
  "input-otp-group": otpGroups,
  "input-otp-slot": otpGroups,
  "input-otp-separator": otpGroups,
}
export const symbolName = (id) =>
  id
    .split("-")
    .map((x) => (x === "otp" ? "OTP" : x[0].toUpperCase() + x.slice(1)))
    .join("")
export const familyOf = (id) =>
  ["card", "dropdown-menu", "field", "input-otp"].find(
    (name) => id === name || id.startsWith(name + "-")
  )
