import {
  avatar,
  border,
  button,
  check,
  col,
  demo,
  flex,
  icon,
  input,
  landscape,
  menu,
  muted,
  pad,
  photo,
  repeat,
  row,
  surface,
  tag,
} from "./shared.mjs"

const details = (title, desc, attrs = "") =>
  "<details " +
  attrs +
  "><summary>" +
  title +
  "</summary><p>" +
  desc +
  "</p></details>"
const questions =
  details(
    "Is it accessible?",
    "Yes. You can use the keyboard to open and close each section.",
    'name="faq"'
  ) +
  details(
    "Can I customize it?",
    "Edit the styles directly in the component.",
    'name="faq"'
  )
const alert = (title, body, attrs = "") =>
  "<Alert " +
  attrs +
  ">" +
  check +
  "<strong>" +
  title +
  "</strong><p>" +
  body +
  "</p></Alert>"
const shape = (ratio, width) =>
  "<AspectRatio ratio={" +
  ratio +
  '} style="max-width:' +
  width +
  ';border-radius:12px">' +
  landscape +
  "</AspectRatio>"
const av = (n = "JD", props = "") =>
  '<Avatar alt="' + n + '" fallback="' + n + '" ' + props + "/>"
const stack =
  '<div style="' +
  flex +
  ';gap:0">' +
  av() +
  av(
    "AL",
    'style="margin-inline-start:-6px;background:#dbeafe;color:#1e40af"'
  ) +
  av(
    "RK",
    'style="margin-inline-start:-6px;background:#fce7f3;color:#be185d"'
  ) +
  "</div>"
const head =
  "<CardHeader><h3>Project settings</h3><p>Manage members and access.</p></CardHeader>"
const cover = '<div style="height:110px;padding:0">' + landscape + "</div>"
const card = (content, attr = "") => "<Card " + attr + ">" + content + "</Card>"
const empty = (body, style = "") =>
  '<Empty style="max-width:24rem;' +
  style +
  '"><header>' +
  body +
  "<h3>No projects yet</h3><p>Create a project to get started.</p></header></Empty>"
const item = (media = "", attr = "", before = "", after = "") =>
  "<Item " +
  attr +
  ">" +
  before +
  media +
  "<div><strong>Profile verified</strong><p>Your account is ready.</p></div>" +
  after +
  "</Item>"
const sk = (w, h, extra = "") =>
  '<Skeleton style="width:' + w + ";height:" + h + ";" + extra + '"/>'
const lines = col(sk("100%", "14px"), sk("78%", "14px"), sk("55%", "14px"))
const content = "You can now close this window."
const cell = (t) =>
  '<div style="display:grid;place-items:center">' + t + "</div>"
const panel = (attrs, one, two) =>
  '<Resizable style="width:min(100%,22rem);height:160px" ' +
  attrs +
  ">" +
  cell(one) +
  '<div role="separator" aria-label="Resize"/>' +
  cell(two) +
  "</Resizable>"
const tabs = (attrs, labels, orientation = "", disabled = false) =>
  "<Tabs " +
  attrs +
  '><div role="tablist" aria-label="Account" ' +
  orientation +
  ">" +
  labels
    .map(
      (n, i) =>
        '<button role="tab" type="button" ' +
        (disabled && i === 1 ? "disabled" : "") +
        ">" +
        n +
        "</button>"
    )
    .join("") +
  '</div><div role="tabpanel">Manage your profile.</div><div role="tabpanel" hidden>Change your password.</div></Tabs>'
const tabNames = ["Account", "Password"]
const table = (action = false, footer = false) =>
  "<Table><table><thead><tr><th>Plan</th><th>Price</th>" +
  (action ? "<th>Actions</th>" : "") +
  "</tr></thead><tbody>" +
  ["Basic", "Pro"]
    .map(
      (n, i) =>
        "<tr><td>" +
        n +
        "</td><td>$" +
        (i ? 40 : 10) +
        "</td>" +
        (action ? "<td>" + button("Remove") + "</td>" : "") +
        "</tr>"
    )
    .join("") +
  "</tbody>" +
  (footer ? "<tfoot><tr><td>Total</td><td>$50</td></tr></tfoot>" : "") +
  "</table></Table>"
const text =
  "The king was furious. He marched into the square and proclaimed a new law."
export default {
  accordion: {
    basic: "<Accordion>" + questions + "</Accordion>",
    multiple:
      "<Accordion>" +
      questions.replaceAll('name="faq"', "open") +
      "</Accordion>",
    disabled: demo(
      "<Accordion>" +
        questions +
        '<details inert="" style="opacity:.5"><summary>Unavailable</summary></details></Accordion>'.replace(
          'inert=""',
          "inert"
        )
    ),
    borders: '<Accordion style="' + pad + '">' + questions + "</Accordion>",
    card:
      "<Accordion>" +
      questions.replaceAll(
        "<details ",
        '<details style="' + pad + ';margin-bottom:8px" '
      ) +
      "</Accordion>",
  },
  alert: {
    basic: alert("Changes saved", content),
    destructive: alert(
      "Payment failed",
      "Check your billing details and try again.",
      'variant="destructive"'
    ),
    action:
      '<Alert><strong>Update available</strong><p>Version 2 is ready.</p><span data-slot="alert-action">' +
      button("Install") +
      "</span></Alert>",
    colors: demo(
      col(
        alert(
          "Success",
          content,
          'style="background:#ecfdf5;color:#065f46;border-color:#a7f3d0"'
        ),
        alert(
          "Heads up",
          "Review your changes.",
          'style="background:#fff7ed;color:#9a3412;border-color:#fed7aa"'
        )
      )
    ),
  },
  "aspect-ratio": {
    square: shape("1", "12rem"),
    portrait: shape("3/4", "9rem"),
  },
  avatar: {
    basic: av(),
    badge: av("AL", "badge"),
    "badge-icon":
      '<div style="position:relative">' +
      av("TS", 'size="lg"') +
      '<span style="position:absolute;bottom:-4px;right:-5px;color:white;background:#2563eb;border-radius:100%;display:grid">' +
      check +
      "</span></div>",
    group: stack,
    "group-count": row(stack, av("+3")),
    "group-count-icon": row(stack, button("+")),
    size: row(av("JD", 'size="sm"'), av("AL"), av("RK", 'size="lg"')),
    dropdown: menu(
      av("AK"),
      '<a href="#profile">Profile</a>' + button("Sign out")
    ),
  },
  "card-header": {},
  "card-content": {},
  "card-footer": {},
  card: {
    small: col(
      card(head + "<CardFooter>Updated today</CardFooter>", 'size="sm"')
    ),
    spacing: demo(col(card(head, 'size="sm"'), card(head)), "", 280),
    "edge-to-edge": col(
      card(
        '<img alt="Sunset" style="height:100px" src="' + photo + '"/>' + head
      )
    ),
    image: demo(
      col(card(cover + head + "<CardFooter>Mountain collection</CardFooter>")),
      "",
      330
    ),
  },
  collapsible: {
    basic:
      "<Collapsible><summary>Show details</summary><p>Additional information about this project.</p></Collapsible>",
    settings:
      "<Collapsible open><summary>Notification settings</summary>" +
      col(
        "<Label><Checkbox defaultChecked/> Email</Label>",
        "<Label><Checkbox/> SMS</Label>"
      ) +
      "</Collapsible>",
    "file-tree":
      '<Collapsible open><summary>src</summary><div style="padding-left:16px"><Collapsible><summary>components</summary><code>button.tsx</code></Collapsible><code>index.ts</code></div></Collapsible>',
  },
  empty: {
    card: empty(icon(), pad),
    outline: empty(icon(), "border:1px dashed currentColor"),
    background: empty(icon(), "background:" + surface),
    avatar: empty(avatar()),
    "avatar-group": empty(row(avatar(), avatar("SM"), avatar("TK"))),
    "input-group":
      "<Empty><header><h3>No results found</h3><p>Try a different search.</p></header>" +
      input("Search projects") +
      "</Empty>",
  },
  item: {
    "muted-group": col(
      item(check, 'variant="muted"'),
      item(avatar(), 'variant="muted"').replace(
        "Profile verified",
        "Identity confirmed"
      )
    ),
    "outline-group": col(
      item(avatar(), 'variant="outline"'),
      item(check, 'variant="outline"').replace(
        "Profile verified",
        "Email confirmed"
      )
    ),
    variant: demo(
      col(
        ...["default", "outline", "muted"].map((v) =>
          item("", 'variant="' + v + '"')
        )
      ),
      "",
      310
    ),
    size: demo(
      col(
        ...["xs", "sm", "default"].map((v) =>
          item(avatar(), 'size="' + v + '" variant="outline"')
        )
      ),
      "",
      320
    ),
    icon: item(check, 'variant="outline"'),
    avatar: item(avatar(), 'variant="outline"'),
    image: item('<img alt="Sunset" src="' + photo + '"/>', 'variant="outline"'),
    group: col(item(check), item(avatar())),
    header: item(
      "",
      'variant="outline"',
      "<header>Account " + tag("Active") + "</header>"
    ),
    link:
      '<a href="#profile" style="color:inherit;text-decoration:none">' +
      item(icon(), 'variant="outline"', "", "<span>↗</span>") +
      "</a>",
    dropdown: item(
      "",
      'variant="outline"',
      "",
      menu("Actions", button("Edit") + button("Share"))
    ),
  },
  separator: {
    vertical: row(
      "Blog",
      '<Separator orientation="vertical"/>',
      "Docs",
      '<Separator orientation="vertical"/>',
      "Source"
    ),
    menu: col("Account", "<Separator/>", "Preferences", "Sign out"),
    list: col(
      row(avatar("TK"), "Taylor"),
      "<Separator/>",
      row(avatar(), " Jordan")
    ),
  },
  skeleton: {
    avatar: sk("48px", "48px", "border-radius:50%"),
    card: col(sk("100%", "110px"), sk("80%", "14px"), sk("55%", "14px")),
    text: lines,
    form: col(sk("40%", "14px"), sk("100%", "32px"), sk("30%", "32px")),
    table: col(
      ...Array.from({ length: 4 }, () =>
        row(sk("25%", "18px"), sk("40%", "18px"), sk("20%", "18px"))
      )
    ),
  },
  table: {
    footer: table(false, true),
    actions: demo(
      table(true),
      'root.addEventListener("click",event=>(event.target as Element).closest("button")?.closest("tr")?.remove(),{signal})'
    ),
  },
  tabs: {
    line: tabs('data-variant="line"', tabNames),
    vertical: tabs("", tabNames, 'aria-orientation="vertical"'),
    disabled: tabs("", tabNames, "", true),
    icons: tabs("", [check + " Profile", icon() + " Add"]),
  },
  resizable: {
    vertical: panel('data-direction="vertical"', "Top", "Bottom"),
    handle: panel('data-initial="35"', "Left", "Right"),
  },
  "scroll-area": {
    "horizontal-demo":
      '<ScrollArea aria-label="Photographs" style="width:min(100%,24rem)"><div style="' +
      flex +
      ';flex-wrap:nowrap">' +
      repeat(
        6,
        (i) =>
          '<div style="min-width:135px;height:135px;filter:hue-rotate(' +
          i * 23 +
          'deg)">' +
          landscape +
          "</div>"
      ) +
      "</div></ScrollArea>",
  },
  typography: {
    ...Object.fromEntries(
      ["h1", "h2", "h3", "h4"].map((h, i) => [
        h,
        "<Typography><" +
          h +
          ">" +
          [
            "The Joke Tax",
            "The King’s Plan",
            "The Joke Tax",
            "People stopped laughing",
          ][i] +
          "</" +
          h +
          "></Typography>",
      ])
    ),
    p: "<Typography><p>" + text + "</p></Typography>",
    blockquote:
      "<Typography><blockquote>Every joke must now be taxed.</blockquote></Typography>",
    table:
      '<Typography><table style="border-spacing:16px"><thead><tr><th>Treasure</th><th>Tax rate</th></tr></thead><tbody><tr><td>100 gold</td><td>20%</td></tr></tbody></table></Typography>',
    list: "<Typography><ul><li>1st level of puns</li><li>2nd level of jokes</li><li>3rd level of one-liners</li></ul></Typography>",
    "inline-code": "<Typography><code>alert-dialog.tsx</code></Typography>",
    lead: '<Typography><p data-lead="">The king had a very unusual sense of humor.</p></Typography>',
    large:
      '<Typography><strong style="font-size:18px">Are you absolutely sure?</strong></Typography>',
    small:
      "<Typography><small>Accept terms and conditions</small></Typography>",
    muted:
      '<Typography><p data-muted="">Enter your email address.</p></Typography>',
  },
}
