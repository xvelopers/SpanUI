import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { nativeTemplate } from "./native-template.mjs"

const catalog = JSON.parse(
  readFileSync(new URL("./examples/catalog.json", import.meta.url), "utf8")
)
const pad =
  "padding:12px;border:1px solid light-dark(#ddd,#444);border-radius:12px"
const check =
  '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12l5 5L20 6"/></svg>'
const faq = `<details name="faq">
  <summary>Is it accessible?</summary>
  <p>Use Tab to reach a question, then press Space or Enter to toggle the answer.</p>
</details>
<details name="faq">
  <summary>Can I customize it?</summary>
  <p>Edit the styles directly in the component.</p>
</details>`
const close =
  '<form method="dialog"><button class="ui-button" type="submit" value="cancel">Close</button></form>'
const options = (labels) =>
  labels.map((label) => ({ label, value: label.toLowerCase() }))
const stack = "display:grid;gap:12px;width:min(100%,20rem)"
const row = "display:flex;align-items:center;gap:8px;flex-wrap:wrap"

// All three renderers use the same content, props and surrounding markup.
// A wrapper is outside the component, so browser behavior still mounts on its root.
export function browserExamples(id, source, interactive) {
  const view = nativeTemplate(id, "html", source, interactive)
  const { markup, projection, context } = view
  const content = projection && markup.slice(...projection).trim()
  const examples = []
  const add = (suffix, title, values = {}, body, frame = "", height = 280) => {
    for (const key of Object.keys(values))
      assert.ok(view.props[key], id + " has no " + key)
    if (typeof body === "function") body = body(content)
    if (body !== undefined)
      assert.ok(
        projection && body && body !== content,
        id + "/" + suffix + " needs distinct content"
      )
    const [before = "", after = ""] = frame.split("<!--example-->")
    assert.ok(!frame || after, id + " incomplete wrapper")
    const root =
      body === undefined
        ? markup
        : markup.slice(0, projection[0]) +
          "\n" +
          body +
          "\n" +
          markup.slice(projection[1])
    const html = (
      (context?.before ?? "") +
      htmlValues(id, root, values) +
      (context?.after ?? "")
    ).replace(/\n[ \t]+\n/g, "\n")
    assert.ok(
      frame || html !== source.trim(),
      id + "/" + suffix + " is unchanged"
    )
    examples.push({ suffix, title, values, body, before, after, html, height })
  }
  const wrap = (
    suffix,
    title,
    style,
    leading = "",
    trailing = "",
    values = {}
  ) =>
    add(
      suffix,
      title,
      values,
      undefined,
      '<div style="' +
        style +
        '">' +
        leading +
        "<!--example-->" +
        trailing +
        "</div>"
    )
  const disabled = () => add("disabled", "Disabled", { disabled: true })
  const text = (suffix, title, body) => add(suffix, title, {}, body)
  const replace = (suffix, title, from, to) =>
    text(suffix, title, (s) => s.replace(from, to))
  const variant = (v, title, body) => add(v, title, { variant: v }, body)
  const sizes = (...values) =>
    values.forEach((size) =>
      add(
        "size-" + size,
        size === "lg" ? "Large" : size === "xs" ? "Extra small" : "Small",
        { size }
      )
    )
  const tip = (suffix, title, message, values = {}) =>
    wrap(suffix, title, stack, "", "<small>" + message + "</small>", values)

  switch (id) {
    case "accordion":
      text("basic", "Basic", faq)
      text("multiple", "Multiple", faq.replaceAll('name="faq"', "open"))
      text(
        "disabled",
        "Disabled",
        faq +
          '\n<details inert style="opacity:.5"><summary>Unavailable</summary></details>'
      )
      add(
        "borders",
        "Borders",
        {},
        faq,
        '<div style="' + pad + ';width:min(100%,24rem)"><!--example--></div>'
      )
      text(
        "card",
        "Card",
        faq.replaceAll(
          "<details ",
          '<details style="' + pad + ';margin-bottom:8px" '
        )
      )
      break
    case "button":
      for (const v of [
        "default",
        "outline",
        "secondary",
        "ghost",
        "destructive",
        "link",
      ])
        variant(
          v,
          v[0].toUpperCase() + v.slice(1),
          v === "destructive"
            ? "Delete draft"
            : v === "outline"
              ? "Cancel"
              : "Continue"
        )
      sizes("xs", "sm", "lg")
      text("with-icon", "With icon", check + " Save changes")
      add(
        "icon",
        "Icon",
        { size: "icon" },
        check +
          '<span style="position:absolute;clip-path:inset(50%)">Confirm</span>'
      )
      add("disabled", "Disabled", { disabled: true }, "Saving…")
      break
    case "badge":
      variant("secondary", "Secondary", "Draft")
      variant("outline", "Outline", "Pending")
      variant("destructive", "Destructive", "Overdue")
      text("icon", "With icon", check + " Verified")
      break
    case "avatar":
      add("basic", "Initials", { label: "Ada Liu" }, "AL")
      add(
        "badge",
        "Status badge",
        { label: "Noah James, online" },
        "NJ <span data-badge></span>"
      )
      sizes("sm")
      break
    case "alert":
      text(
        "basic",
        "Basic",
        "<strong>Draft saved</strong><p>You can finish your application later.</p>"
      )
      variant(
        "destructive",
        "Destructive",
        "<strong>Payment failed</strong><p>Check your billing address and try again.</p>"
      )
      text(
        "action",
        "With action",
        "<strong>Profile incomplete</strong><details><summary>What is missing?</summary><p>Add a display name.</p></details>"
      )
      break
    case "aspect-ratio":
      wrap(
        "square",
        "Square crop",
        "width:12rem;height:12rem;display:grid;place-items:center;overflow:hidden;border-radius:12px;grid-template-columns:21.33rem;justify-content:center"
      )
      wrap(
        "portrait",
        "Portrait crop",
        "width:9rem;height:12rem;display:grid;place-items:center;overflow:hidden;border-radius:12px;grid-template-columns:21.33rem;justify-content:center"
      )
      text(
        "caption",
        "With caption",
        content +
          '<strong style="position:absolute;bottom:1rem;left:1rem;color:white;background:#171717;padding:4px 8px">Sunset</strong>'
      )
      break
    case "attachment":
      sizes("xs", "sm")
      replace(
        "image",
        "Image details",
        /Project brief.pdf|PDF · 248 KB/g,
        (k) => (k.startsWith("PDF") ? "PNG · 120 KB" : "Studio cover.png")
      )
      break
    case "bubble":
      add(
        "alignment",
        "Right aligned",
        { align: "end" },
        "<p>I just sent the updated files.</p>"
      )
      text(
        "collapsible",
        "Collapsible message",
        "<details><summary>Project update</summary><p>Three new screens are ready to review.</p></details>"
      )
      text(
        "reactions",
        "Reaction count",
        "<p>Ready to ship!</p><footer>♥ 12</footer>"
      )
      break
    case "card":
      text(
        "small",
        "Small",
        '<header><strong>Monthly visitors</strong></header><section><strong style="font-size:2rem">2,480</strong></section>'
      )
      text(
        "spacing",
        "Compact spacing",
        '<section style="padding:12px"><strong>Project Atlas</strong><p>Updated today</p></section>'
      )
      text(
        "edge-to-edge",
        "Edge to edge",
        '<div style="background:#0369a1;color:white;padding:2rem">Project Atlas</div><footer>Updated today</footer>'
      )
      break
    case "card-action":
      text(
        "details",
        "Expandable action",
        "<details><summary>Plan</summary>Free</details>"
      )
      break
    case "card-content":
      text(
        "usage",
        "Storage usage",
        '<p>Storage used</p><progress value="8" max="10">80%</progress>'
      )
      break
    case "card-description":
      text("hint", "Usage hint", "Includes files shared with your team.")
      break
    case "card-footer":
      text("summary", "Storage summary", "<small>2 GB remaining</small>")
      break
    case "card-header":
      text(
        "summary",
        "Plan overview",
        "<strong>Personal plan</strong><p>10 GB included</p>"
      )
      break
    case "card-title":
      text("icon", "Title with icon", check + " Account storage")
      break
    case "collapsible":
      text(
        "basic",
        "Basic",
        "<summary>Return policy</summary><p>Return unused items within 30 days.</p>"
      )
      text(
        "settings",
        "Settings",
        '<summary>Notifications</summary><label><input type="checkbox" checked /> Weekly digest</label>'
      )
      text(
        "file-tree",
        "File tree",
        "<summary>Project</summary><details><summary>Assets</summary><p>cover.png</p></details>"
      )
      break
    case "empty":
      wrap("outline", "Outline", pad)
      wrap(
        "background",
        "Background",
        "background:light-dark(#f5f5f5,#252525);border-radius:12px"
      )
      text(
        "card",
        "No results",
        "<header><h3>No matching orders</h3><p>Try a shorter search term.</p></header>"
      )
      break
    case "item":
      variant("muted", "Muted")
      sizes("sm")
      text("icon", "With icon", check + "<strong>Invoice paid</strong>")
      break
    case "marker":
      variant("status", "Status", "Connected")
      text("icon", "With icon", check + " Resolved")
      text("separator", "Date separator", "Yesterday")
      break
    case "message":
      add(
        "reply",
        "Outgoing reply",
        { align: "end" },
        "<div><header>You</header><p>I can review this today.</p></div>"
      )
      text(
        "attachment",
        "File message",
        "<div><header>Kim</header><p>Here is the draft.</p><small>Proposal.pdf · 3 MB</small></div>"
      )
      break
    case "message-scroller":
      replace(
        "group-chat",
        "Group chat",
        "The new homepage is ready to review.",
        "Maya · Can you review the final design?"
      )
      text(
        "previous-context",
        "Previous messages",
        "<p>Yesterday</p><p>Can we meet this afternoon?</p><p>Yes, see you at four.</p>"
      )
      break
    case "trace":
      text(
        "static",
        "Static",
        "<strong>Read 3 documents</strong><p>Finished in 4 seconds.</p>"
      )
      text(
        "collapsible",
        "Collapsible",
        content.replace("<details open>", "<details>")
      )
      text(
        "steps",
        "Steps",
        "<details open><summary>Plan</summary><ol><li>Read the brief</li><li>Compare prices</li><li>Draft a reply</li></ol></details>"
      )
      break
    case "typography":
      for (const [tag, body] of Object.entries({
        h1: "Project journal",
        h2: "Design principles",
        h3: "Reading order",
        h4: "Section labels",
        p: "Short paragraphs help readers scan a page.",
        blockquote: "Make each word count.",
        table: "<tbody><tr><th>Plan</th><td>Starter</td></tr></tbody>",
        list: "<li>Design</li><li>Build</li>",
        "inline-code": "npm run build",
        lead: "A practical guide to layout.",
        large: "Order confirmed",
        small: "Updated today",
        muted: "Last edited yesterday",
      })) {
        const el =
          {
            list: "ul",
            "inline-code": "code",
            lead: "p",
            large: "strong",
            muted: "p",
          }[tag] ?? tag
        text(
          tag,
          tag[0].toUpperCase() + tag.slice(1).replace("-", " "),
          "<" +
            el +
            (tag === "muted"
              ? ' style="opacity:.7"'
              : tag === "lead"
                ? ' style="font-size:1.25rem"'
                : "") +
            ">" +
            body +
            "</" +
            el +
            ">"
        )
      }
      break
    case "checkbox":
    case "switch":
      add(
        "basic",
        "Initially checked",
        { checked: true },
        "Email notifications"
      )
      disabled()
      tip(
        "description",
        "With description",
        "You can change this preference at any time."
      )
      wrap("choice-card", "Choice card", pad)
      if (id === "checkbox")
        add("required", "Required", { required: true }, "I accept the terms")
      break
    case "field":
      for (const type of [
        "input",
        "textarea",
        "select",
        "slider",
        "checkbox",
        "radio",
      ]) {
        const label = {
          input: "Name",
          textarea: "Notes",
          select: "Status",
          slider: "Volume",
          checkbox: "Send reminders",
          radio: "Weekly",
        }[type]
        const input =
          type === "textarea"
            ? '<textarea id="control" rows="3"></textarea>'
            : type === "select"
              ? '<select id="control"><option>Open</option><option>Closed</option></select>'
              : '<input id="control" type="' +
                ({ input: "text", slider: "range" }[type] ?? type) +
                '" />'
        text(
          type,
          type[0].toUpperCase() + type.slice(1),
          '<label for="control">' + label + "</label>" + input
        )
      }
      add("horizontal", "Horizontal", { orientation: "horizontal" })
      break
    case "field-label":
      text(
        "required",
        "Required indicator",
        'Company name <span aria-hidden="true">*</span>'
      )
      break
    case "field-legend":
      text("compact", "Compact", "<small>Contact</small>")
      break
    case "field-description":
      text("hint", "Hint", "Your username appears on your public profile.")
      break
    case "field-error":
      text("custom", "Custom error", "Please enter your work email address.")
      break
    case "field-group":
      text(
        "nested",
        "Nested",
        "<fieldset><legend>Profile</legend>" + content + "</fieldset>"
      )
      break
    case "field-set":
      replace("disabled", "Disabled", /<input\b/g, "<input disabled")
      break
    case "label":
      text(
        "field-demo",
        "Email field",
        'Email <input type="email" name="email" placeholder="you&#64;example.com" />'
      )
      break
    case "input":
    case "textarea":
      disabled()
      add("required", "Required", {
        required: true,
        placeholder:
          id === "input" ? "Work email (required)" : "Message (required)",
      })
      add("basic", "Prefilled", {
        value: id === "input" ? "team@example.com" : "Can we meet on Thursday?",
      })
      wrap(
        "field",
        "With label",
        stack,
        id === "input"
          ? "<strong>Email address</strong>"
          : "<strong>Message</strong>"
      )
      if (id === "input") {
        add("file", "File upload", {
          type: "file",
          label: "Upload a file",
          name: "attachment",
        })
        add("search", "Search field", {
          type: "search",
          label: "Search",
          placeholder: "Search projects",
          name: "query",
        })
      }
      break
    case "input-group":
      text(
        "text",
        "Text prefix",
        '<span>https://</span><input aria-label="Domain" placeholder="example.com" />'
      )
      text(
        "kbd",
        "Keyboard hint",
        '<input type="search" aria-label="Search projects" placeholder="Search projects" /><kbd>Ctrl K</kbd>'
      )
      text(
        "textarea",
        "Textarea",
        '<textarea rows="3" aria-label="Notes" placeholder="Notes"></textarea>'
      )
      text(
        "icon",
        "Icon",
        check + '<input aria-label="Status" value="Verified" readonly />'
      )
      wrap("in-card", "In card", pad)
      break
    case "input-otp":
      disabled()
      text(
        "four-digits",
        "Four digits",
        '<span class="ui-input-otp-slot" aria-hidden="true"></span>'.repeat(4)
      )
      add("prefilled", "Prefilled digits", { value: "123" })
      tip("pattern", "Numeric code", "Enter the six digits from your email.")
      break
    case "input-otp-separator":
      text("dot", "Dot separator", "•")
      break
    case "input-otp-group":
      replace(
        "short",
        "Short group",
        /<span class="ui-input-otp-slot"[^>]*><\/span>/,
        ""
      )
      break
    case "input-otp-slot":
      tip("pin", "PIN entry", "Only digits are accepted.")
      break
    case "native-select":
    case "select":
      if (id === "select")
        add("groups", "Groups", {
          label: "Produce",
          name: "produce",
          items: [
            { value: "", label: "Choose produce" },
            { value: "apple", label: "Apple", group: "Fruit" },
            { value: "plum", label: "Plum", group: "Fruit" },
            { value: "carrot", label: "Carrot", group: "Vegetables" },
            { value: "onion", label: "Onion", group: "Vegetables" },
          ],
        })
      add("selected", "Initial selection", {
        value: id === "select" ? "apple" : "done",
      })
      disabled()
      add("choices", "Custom options", {
        items: options(
          id === "select"
            ? ["Mango", "Peach", "Plum"]
            : ["Ready", "Delayed", "Delivered"]
        ),
        value: id === "select" ? "peach" : "ready",
      })
      if (id === "select")
        add("scrollable", "Scrollable", {
          items: options([
            "Apricot",
            "Apple",
            "Banana",
            "Cherry",
            "Date",
            "Fig",
            "Grape",
            "Kiwi",
            "Lemon",
            "Lime",
            "Mango",
            "Orange",
            "Peach",
            "Plum",
            "Pear",
          ]),
          value: "kiwi",
        })
      add("unavailable", "Unavailable option", {
        items: [
          { value: "", label: "Choose an option" },
          { value: "sold", label: "Sold out", disabled: true },
          { value: "available", label: "Available" },
        ],
        value: "",
      })
      break
    case "combobox":
      disabled()
      add("basic", "Initial city", { value: "Paris" })
      add("custom", "Custom cities", {
        items: ["Athens", "Brussels", "Copenhagen", "Dublin"],
        placeholder: "Find a city",
      })
      break
    case "multi-select":
      add("custom-options", "Custom options", {
        items: options(["Italian", "Korean", "Spanish", "Turkish"]),
        values: ["italian", "korean"],
      })
      add("empty", "Empty selection", {
        values: [],
        placeholder: "Choose languages",
      })
      add("selected", "Multiple selections", { values: ["nl", "fr", "de"] })
      break
    case "tags-input":
      add("empty", "Empty state", { values: [], placeholder: "Add a topic" })
      add("topics", "Initial tags", { values: ["CSS", "HTML", "JavaScript"] })
      break
    case "number-field":
      add(
        "decimal",
        "Decimal steps",
        { min: 0, max: 10, step: 0.25, value: 1.5 },
        "Weight (kg)"
      )
      add(
        "form",
        "Team seats",
        { name: "seats", min: 1, max: 12, value: 3 },
        "Seats"
      )
      add(
        "negative",
        "Negative values",
        { min: -10, max: 10, value: -4 },
        "Temperature"
      )
      break
    case "slider":
      disabled()
      add("steps", "Steps of ten", { step: 10, value: 40 })
      wrap(
        "vertical",
        "Vertical",
        "display:grid;align-items:center;width:12rem;height:12rem;transform:rotate(-90deg)"
      )
      break
    case "progress":
      wrap("label", "With label", stack, "<strong>Upload · 35%</strong>", "", {
        value: 35,
      })
      add("complete", "Complete", { value: 100 })
      add("steps", "Three of five", {
        value: 3,
        max: 5,
        label: "Steps completed",
      })
      break
    case "radio-group":
      add("horizontal", "Horizontal", { orientation: "horizontal" })
      replace("disabled", "Disabled choice", /<input /, "<input disabled ")
      tip("description", "Description", "Choose how often to receive email.")
      wrap("choice-card", "Choice card", pad)
      break
    case "segmented-control":
      sizes("sm")
      replace("disabled", "Disabled choice", /<input /, "<input disabled ")
      replace("multiple", "Multiple", /type="radio"/g, 'type="checkbox"')
      wrap("form", "Report interval", stack, "<strong>Report interval</strong>")
      break
    case "calendar":
    case "date-picker":
      add("basic", "Initial date", { value: "2026-04-15" })
      wrap("field", "With label", stack, "<strong>Delivery date</strong>", "", {
        name: "delivery",
      })
      break
    case "range-calendar":
      wrap(
        "booking",
        "Booking dates",
        stack,
        "<strong>Choose your stay</strong>",
        "",
        { startName: "arrival", endName: "departure" }
      )
      break
    case "chart":
      for (const [suffix, title, series] of [
        ["weekly", "Weekly totals", [11, 27, 15, 28]],
        ["trend", "Upward trend", [16, 27, 36, 49, 60]],
      ])
        add(suffix, title, {
          label: title,
          data: series.map((value, i) => ({ label: "W" + (i + 1), value })),
        })
      break
    case "data-table":
      add("pagination", "Two rows per page", { pageSize: "2" })
      add("all", "Larger page", { pageSize: "20" })
      break
    case "table":
      replace(
        "footer",
        "With footer",
        /<tfoot>[\s\S]*?<\/table>/,
        '<tfoot><tr><th scope="row">Invoices</th><td colspan="2">3</td></tr></tfoot></table>'
      )
      replace("status", "Past due", /Pending/g, "Past due")
      break
    case "toggle":
      disabled()
      add("pressed", "Pressed", { pressed: true })
      variant("default", "Default", "Follow")
      text("text", "Text only", "Bookmark")
      break
    case "toggle-group":
      replace("disabled", "Disabled item", /<button/, "<button disabled")
      variant("default", "Default")
      replace("font-weight-selector", "Text styles", /Bold/g, "Strong")
      break
    case "color-picker":
      for (const v of ["circle", "swatch", "inline"])
        variant(v, v[0].toUpperCase() + v.slice(1))
      break
    case "button-group":
      add("orientation", "Vertical", { orientation: "vertical" })
      replace("size", "Small", /<button /g, '<button data-size="sm" ')
      replace("disabled", "Disabled item", /<button /, "<button disabled ")
      break
    case "breadcrumb":
      replace("basic", "Project path", "Website redesign", "Mobile app")
      replace("ellipsis", "Ellipsis", "Projects", "…")
      break
    case "carousel":
      replace("labels", "Named slides", />\s*([1-5])\s*</g, ">Slide $1<")
      tip(
        "keyboard",
        "Keyboard navigation",
        "Focus the carousel and use the arrow keys."
      )
      break
    case "navigation-menu":
      replace("team", "Team menu", "Team", "People")
      break
    case "menubar":
      replace("groups", "Departments", "Engineering", "Marketing")
      replace("icons", "Status icons", "Completed", "✓ Completed")
      break
    case "pagination":
      replace("icons-only", "Compact arrows", /Previous|Next/g, (m) =>
        m === "Previous" ? "‹" : "›"
      )
      wrap(
        "simple",
        "With page count",
        stack,
        "<small>Showing 11–20 of 30</small>"
      )
      break
    case "sidebar":
      add("offcanvas", "Off canvas", { collapsible: "offcanvas" })
      replace("menu-badge", "Menu badge", "Inbox", "Inbox <small>3</small>")
      replace("header", "Team header", "Workspace", "Design team")
      break
    case "stepper":
      replace(
        "form",
        "Registration steps",
        /Cart|Shipping|Payment/g,
        (k) => ({ Cart: "Profile", Shipping: "Team", Payment: "Plan" })[k]
      )
      break
    case "tabs":
      replace(
        "disabled",
        "Disabled tab",
        /<button type="button" role="tab">Reports/,
        '<button type="button" role="tab" disabled>Reports'
      )
      replace(
        "icons",
        "With icons",
        ">Overview</button>",
        ">" + check + " Overview</button>"
      )
      replace(
        "account",
        "Account tabs",
        /Overview|Analytics|Reports|12 projects are active. Three tasks are due today.|Page views are up 24% this month.|Three reports are ready to download./g,
        (k) =>
          ({
            Overview: "Profile",
            Analytics: "Billing",
            Reports: "Security",
            "12 projects are active. Three tasks are due today.":
              "Your profile is public.",
            "Page views are up 24% this month.": "Your plan renews next month.",
            "Three reports are ready to download.":
              "Two-step verification is on.",
          })[k]
      )
      break
    case "dropdown-menu":
      text(
        "basic",
        "Basic",
        content.replace(
          /<hr[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*<\/div>$/,
          "</div></div>"
        )
      )
      replace("submenu", "Submenu", /Order/g, "Sort order")
      replace("icons", "With icons", "Last edited", check + " Last edited")
      replace(
        "shortcuts",
        "Shortcuts",
        "Date created",
        "Date created <kbd>D</kbd>"
      )
      break
    case "dropdown-menu-item":
    case "dropdown-menu-radio-item":
    case "dropdown-menu-checkbox-item":
      disabled()
      break
    case "dropdown-menu-content":
      replace("compact", "List view", "Board", "Timeline")
      break
    case "dropdown-menu-group":
      replace("status", "Custom status", "In progress", "In review")
      break
    case "dropdown-menu-label":
      text("hint", "Section heading", "Publishing status")
      break
    case "dropdown-menu-radio-group":
      replace("contrast", "Theme options", "Dark", "High contrast")
      break
    case "dropdown-menu-separator":
      tip(
        "grouped",
        "Grouped choices",
        "Choose a time period from either group."
      )
      break
    case "dropdown-menu-shortcut":
      text("keys", "Modifier key", "Ctrl I")
      break
    case "dropdown-menu-sub":
      replace("teams", "Custom team", "Marketing", "Research")
      break
    case "dropdown-menu-sub-content":
      replace("formats", "Image formats", "WebP", "AVIF")
      break
    case "dropdown-menu-sub-trigger":
      replace("icon", "Folder icon", "Folder", "＋ Folder")
      break
    case "dropdown-menu-trigger":
      text("icon", "With icon", check + " View")
      variant("secondary", "Secondary")
      break
    case "context-menu":
      add("basic", "Task status", { trigger: "Right-click to change status" })
      replace("icons", "With icons", "Done", check + " Done")
      break
    case "command":
      replace("groups", "Teams", /Workspace|Account/g, (k) =>
        k === "Workspace" ? "Projects" : "Personal"
      )
      replace(
        "shortcuts",
        "Shortcuts",
        "New project",
        "New project <kbd>Ctrl N</kbd>"
      )
      break
    case "dialog":
    case "drawer":
    case "sheet":
    case "alert-dialog": {
      const heading = {
        "alert-dialog": "Discard draft?",
        dialog: "Edit profile",
        drawer: "Daily goal",
        sheet: "Edit workspace",
      }[id]
      const short =
        "<header><h2>" +
        heading +
        "</h2><p>Changes take effect when you save.</p></header>"
      if (id === "alert-dialog") {
        replace(
          "destructive",
          "Destructive action",
          /Discard draft\?/,
          "Permanently discard draft?"
        )
        replace(
          "small",
          "Small",
          /<p>[\s\S]*?<\/p>/,
          "<p>This cannot be undone.</p>"
        )
      } else {
        replace(
          "no-close-button",
          "Without corner button",
          /<button[^>]*aria-label="Close"[^>]*>[\s\S]*?<\/button>/,
          ""
        )
        text(
          "scrollable-content",
          "Scrollable content",
          short +
            '<div style="max-height:9rem;overflow:auto" tabindex="0" role="region" aria-label="Recent activity"><ol>' +
            Array.from(
              { length: 12 },
              (_, i) => "<li>Revision " + (12 - i) + " saved</li>"
            ).join("") +
            "</ol></div>" +
            close
        )
      }
      break
    }
    case "popover":
      add(
        "basic",
        "Basic",
        { trigger: "Show details" },
        "<strong>Image size</strong><p>1200 × 800 pixels</p>"
      )
      add(
        "form",
        "Image settings",
        { trigger: "Resize image" },
        content.replace("Width", "Width (px)")
      )
      break
    case "hover-card":
      add(
        "profile",
        "Team member",
        { trigger: "Maya Kim" },
        "<strong>Maya Kim</strong><p>Product designer in Toronto</p>"
      )
      break
    case "tooltip":
      add(
        "keyboard",
        "Keyboard hint",
        { trigger: "Save draft" },
        "Press Ctrl + S to save"
      )
      add(
        "help",
        "Help text",
        { trigger: "Where is my order?" },
        "Look for a tracking link in your email."
      )
      break
    case "toast":
      text(
        "description",
        "Description",
        "<strong>Draft saved</strong><p>Last updated a moment ago.</p>"
      )
      add("duration", "Short duration", {
        duration: "2000",
        trigger: "Show for two seconds",
      })
      break
    case "sonner":
      add("description", "Description", {
        trigger: "Schedule meeting",
        title: "Event created",
        description: "Team meeting · Tuesday at 9 AM",
      })
      break
    case "direction":
      add(
        "english",
        "Left to right",
        { dir: "ltr", lang: "en" },
        "<p>You have a new invitation.</p>"
      )
      break
    case "questionnaire":
      replace(
        "multiple",
        "Multiple choices",
        "Which tools do you use?",
        "Which tools do you use? Select all that apply."
      )
      replace(
        "freeform",
        "Free response",
        "What would make your work easier?",
        "What would you like to learn next?"
      )
      break
    case "resizable":
      replace("handle", "Split workspace", /Notes|Preview/g, (m) =>
        m === "Notes" ? "Editor" : "Output"
      )
      break
    case "scroll-area":
      replace(
        "list",
        "Release checklist",
        "Project milestones",
        "Release checklist"
      )
      break
    case "separator":
      wrap("card", "Settings card", pad)
      break
    case "skeleton":
      add("avatar", "Square avatar", {
        style: "width:3rem;height:3rem;border-radius:8px",
      })
      add("small", "Small avatar", {
        style: "width:2rem;height:2rem;border-radius:50%",
      })
      break
    case "spinner":
      add(
        "button",
        "Loading button",
        {},
        undefined,
        '<button type="button" disabled style="' +
          row +
          ";" +
          pad +
          '"><!--example-->Saving…</button>'
      )
      wrap(
        "empty",
        "Waiting for data",
        stack + ";justify-items:center",
        "",
        "<small>Fetching projects</small>"
      )
      break
    case "kbd":
      text("group", "Modifier key", "Shift")
      wrap("tooltip", "Shortcut help", pad)
      break
    case "code-block":
      text("basic", "Basic", "<span>console.log('Hello, world!')</span>")
      text(
        "line-numbers",
        "Line numbers",
        "<span>const title = 'Welcome'</span><span>console.log(title)</span>"
      )
      text(
        "highlighted-lines",
        "Highlighted lines",
        '<span>const user = "Ada"</span><span style="background:#fde04744">console.log(user)</span>'
      )
      break
  }
  if (catalog[id]?.some((x) => x.suffix === "rtl") && id !== "direction")
    add(
      "rtl",
      "Right to left",
      {},
      undefined,
      '<div dir="rtl" style="width:100%;display:grid;justify-items:center"><!--example--></div>',
      360
    )
  assert.ok(examples.length, id + " needs an example")
  assert.equal(new Set(examples.map((e) => e.suffix)).size, examples.length, id)
  return examples
}

function htmlValues(id, source, values) {
  let html = source
  function set(key, value, tag = /^<[^>]+>/) {
    const attr = new RegExp("\\s" + key + '(?:="[^"]*")?(?=[\\s/>])', "g")
    html = html.replace(tag, (m) =>
      m
        .replace(attr, "")
        .replace(
          /^(<[\w-]+)/,
          "$1 " +
            key +
            (value === true
              ? ""
              : '="' + String(value).replaceAll('"', "&quot;") + '"')
        )
    )
  }
  const input = /<(?:input|textarea|select)\b[^>]*>/
  if (values.items) {
    if (id === "combobox")
      html = html.replace(
        /<div role="option"[\s\S]*?(?=<div data-empty)/,
        values.items
          .map(
            (x) => '<div role="option" data-value="' + x + '">' + x + "</div>"
          )
          .join("\n")
      )
    else
      html = html.replace(
        /<option[\s\S]*?<\/select>/,
        values.items
          .map(
            (x) =>
              '<option value="' +
              x.value +
              '"' +
              (x.group ? ' data-group="' + x.group + '"' : "") +
              (x.disabled ? " disabled" : "") +
              ">" +
              x.label +
              "</option>"
          )
          .join("\n") + "\n</select>"
      )
  }
  for (const [key, value] of Object.entries(values)) {
    if (key === "items") continue
    if (key === "trigger")
      html = html.replace(/(<button[^>]*>)[^<]*/, "$1" + value)
    else if (key === "pressed") {
      set("aria-pressed", String(value))
      html = html.replace('fill="none"', 'fill="currentColor"')
    } else if (key === "value" || key === "values") {
      if (id === "tags-input") set("data-tags", JSON.stringify(value))
      else if (html.includes("<select")) {
        html = html.replace(
          /<option value="([^"]*)"([^>]*)>/g,
          (_, v, attrs) =>
            '<option value="' +
            v +
            '"' +
            attrs.replace(" selected", "") +
            ([].concat(value).includes(v) ? " selected" : "") +
            ">"
        )
      } else if (id === "textarea")
        html = html.replace("</textarea>", value + "</textarea>")
      else if (id === "progress") {
        set("value", value)
        html = html.replace(/>[^<]+<\/progress>/, ">" + value + "</progress>")
      } else set(key, value, id === "number-field" ? /<input\b[^>]*>/g : input)
    } else if (key === "label")
      set(
        "aria-label",
        value,
        id === "select"
          ? /<[^>]*aria-label="[^"]*"[^>]*>/g
          : /<[^>]*aria-label="[^"]*"[^>]*>/
      )
    else if (key === "name") set("name", value, /<[^>]* name="[^"]+"[^>]*>/)
    else if (key === "disabled")
      set(
        "disabled",
        true,
        id === "select"
          ? /<(?:select|button)\b[^>]*>/g
          : html.match(input)
            ? input
            : undefined
      )
    else if (["type", "required", "placeholder", "checked"].includes(key))
      set(key, value, input)
    else if (key === "startName" || key === "endName")
      html = html.replace(
        'name="' + key.slice(0, -4) + '"',
        'name="' + value + '"'
      )
    else if (key === "data") set("data-points", JSON.stringify(value))
    else if (["min", "max", "step"].includes(key) && id === "number-field")
      set(key === "step" ? "data-step" : "aria-value" + key, value, input)
    else if (["min", "max", "step", "style", "dir", "lang"].includes(key))
      set(key, value)
    else
      set("data-" + key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()), value)
  }
  return html
}
