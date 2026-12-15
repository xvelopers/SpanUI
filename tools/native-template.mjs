import { parseFragment } from "parse5"

// Work against source offsets so SVG casing, whitespace and native attributes
// survive translation into both template languages.
function elements(markup) {
  const root = parseFragment(markup, { sourceCodeLocationInfo: true })
  function flatten(node) {
    return [
      ...(node.tagName ? [node] : []),
      ...(node.childNodes || []).flatMap(flatten),
    ]
  }
  return flatten(root)
}
const attr = (node, key) => node?.attrs.find((a) => a.name === key)?.value
const componentPart =
  /^(?:card-.+|field-(?:description|error|label|legend)|dropdown-menu-.+|input-otp-.+|kbd|separator|skeleton)$/
export function nativeTemplate(id, fw, source, interactive, whole = false) {
  const angular = fw === "angular"
  const props = {}
  let projection
  let slot = false
  let markup =
    fw === "html"
      ? source.trim()
      : source.trim().replaceAll("{", "&#123;").replaceAll("}", "&#125;")
  if (angular) markup = markup.replaceAll("@", "&#64;")
  let nodes = elements(markup)
  let context
  if (!whole && componentPart.test(id)) {
    const part = nodes.find((node) =>
      attr(node, "class")
        ?.split(" ")
        .includes("ui-" + id)
    )
    if (!part) throw Error("Missing part " + id)
    const { startOffset, endOffset } = part.sourceCodeLocation
    context = {
      before: markup.slice(0, startOffset),
      after: markup.slice(endOffset),
    }
    markup = markup.slice(startOffset, endOffset)
    nodes = elements(markup)
    interactive = false
  }
  const root = nodes[0],
    tag = root.tagName
  const find = (tag) => nodes.find((n) => n.tagName === tag)
  const changes = []
  function replace(start, end, value) {
    changes.push({ start, end, value })
  }
  function add(node, value) {
    const start =
      node.sourceCodeLocation.startTag.startOffset + node.tagName.length + 1
    replace(start, start, " " + value)
  }
  function set(node, key, value) {
    const found = node.sourceCodeLocation.attrs?.[key]
    if (found) replace(found.startOffset, found.endOffset, value)
    else add(node, value)
  }
  function property(key, value, type = typeof value, model = false) {
    props[key] = { value: JSON.stringify(value), type, model }
  }
  function bind(
    node,
    attribute,
    key,
    initial = attr(node, attribute),
    type = typeof initial
  ) {
    property(key, initial, type)
    const attrName = /^(data-|aria-|for$)/.test(attribute)
      ? "attr." + attribute
      : attribute
    set(
      node,
      attribute,
      angular
        ? "[" + attrName + ']="' + key + '()"'
        : attribute + "={" + key + "}"
    )
  }
  function content(node) {
    const { startTag, endTag } = node.sourceCodeLocation
    if (!endTag) return
    slot = true
    projection = [startTag.endOffset, endTag.startOffset]
    replace(
      startTag.endOffset,
      startTag.endOffset,
      angular ? "<ng-content>" : "{#if children}{@render children()}{:else}"
    )
    replace(
      endTag.startOffset,
      endTag.startOffset,
      angular ? "</ng-content>" : "{/if}"
    )
  }
  if (!angular) {
    add(root, "{...attributes}")
    if (attr(root, "class"))
      set(
        root,
        "class",
        'class={["' + attr(root, "class") + '", attributes.class]}'
      )
  }
  if (id === "toggle") {
    property("pressed", false, "boolean", true)
    set(
      root,
      "aria-pressed",
      angular
        ? '[attr.aria-pressed]="pressed()" (click)="pressed.set(!pressed())"'
        : "aria-pressed={pressed} onclick={(event)=>{pressed=!pressed;attributes.onclick?.(event)}}"
    )
    set(
      find("svg"),
      "fill",
      angular
        ? "[attr.fill]=\"pressed() ? 'currentColor' : 'none'\""
        : "fill={pressed ? 'currentColor' : 'none'}"
    )
    interactive = false
  }
  if (["dialog", "drawer", "sheet", "alert-dialog"].includes(id)) {
    property("open", false, "boolean", true)
    add(
      find("button"),
      angular ? '(click)="open.set(true)"' : "onclick={() => open=true}"
    )
    add(
      find("dialog"),
      angular ? '(close)="open.set(false)"' : "onclose={() => open=false}"
    )
  }
  if (interactive) add(root, angular ? "#control" : "bind:this={element}")
  for (const key of [
    "variant",
    "size",
    "orientation",
    "align",
    "state",
    "duration",
    "page-size",
    "collapsible",
  ]) {
    if (attr(root, "data-" + key) !== undefined)
      bind(root, "data-" + key, key === "page-size" ? "pageSize" : key)
  }
  if (attr(root, "aria-label")) bind(root, "aria-label", "label")
  if (attr(root, "dir"))
    bind(root, "dir", "dir", attr(root, "dir"), '"rtl" | "ltr" | "auto"')
  if (attr(root, "for")) bind(root, "for", "htmlFor")
  if (attr(root, "id")) bind(root, "id", "elementId")
  if (tag === "button") {
    bind(root, "type", "type", "button", '"button" | "submit" | "reset"')
    bind(root, "disabled", "disabled", false)
  }
  const inputs = [
    "checkbox",
    "switch",
    "slider",
    "textarea",
    "input",
    "native-select",
    "select",
    "combobox",
    "color-picker",
    "input-otp",
    "calendar",
    "date-picker",
  ]
  if (inputs.includes(id)) {
    const node = find("select") || find("textarea") || find("input")
    const check = id === "checkbox" || id === "switch"
    const slider = id === "slider"
    const key = check ? "checked" : "value"
    const initial = check
      ? false
      : slider
        ? 75
        : id === "native-select"
          ? "active"
          : attr(node, "value") || ""
    property(key, initial, typeof initial, true)
    const event =
      check ||
      node.tagName === "select" ||
      ["color-picker", "calendar", "date-picker"].includes(id)
        ? "change"
        : "input"
    const field = slider ? "valueAsNumber" : key
    const ref = angular ? "field" : "event.currentTarget"
    const change = angular
      ? "(" + event + ')="' + key + ".set(" + ref + "." + field + ')"'
      : "on" + event + "={(event) => " + key + " = " + ref + "." + field + "}"
    set(
      node,
      key,
      angular
        ? "#field [" + key + ']="' + key + '()" ' + change
        : check || slider || node.tagName === "select" || id === "textarea"
          ? "bind:" + key
          : key + "={" + key + "} " + change
    )
    if (id === "combobox")
      add(
        node,
        angular
          ? '(change)="value.set(field.value)"'
          : "onchange={(event) => value = event.currentTarget.value}"
      )
    if (id === "input") bind(node, "type", "type")
    if (slider)
      for (const k of ["min", "max", "step"])
        bind(node, k, k, Number(attr(node, k) || 1))
    if (attr(node, "name")) bind(node, "name", "name")
    if (attr(node, "placeholder")) bind(node, "placeholder", "placeholder")
    if (node !== root && attr(node, "aria-label"))
      bind(node, "aria-label", "label")
    if (id === "select") {
      bind(find("button"), "disabled", "disabled", false)
      bind(find("button"), "aria-label", "label")
      set(
        nodes.find((node) => attr(node, "role") === "listbox"),
        "aria-label",
        angular ? '[attr.aria-label]="label()"' : "aria-label={label}"
      )
      set(
        node,
        "disabled",
        angular ? '[disabled]="disabled()"' : "disabled={disabled}"
      )
    } else if (!["color-picker", "calendar", "date-picker"].includes(id)) {
      bind(node, "disabled", "disabled", false)
    }
    if (
      [
        "input",
        "textarea",
        "checkbox",
        "select",
        "native-select",
        "input-otp",
        "combobox",
      ].includes(id)
    )
      bind(node, "required", "required", false)
    if (check) {
      slot = true
      const { endOffset } = node.sourceCodeLocation
      replace(
        endOffset,
        endOffset,
        angular ? "<ng-content>" : "{#if children}{@render children()}{:else}"
      )
      const end = root.sourceCodeLocation.endTag.startOffset
      projection = [endOffset, end]
      replace(end, end, angular ? "</ng-content>" : "{/if}")
    }
  }
  if (id === "progress") {
    bind(root, "value", "value", 65)
    bind(root, "max", "max", 100)
    const { startTag, endTag } = root.sourceCodeLocation
    replace(
      startTag.endOffset,
      endTag.startOffset,
      angular ? "{{value()}}" : "{value}"
    )
  }
  // Link controls before mount. Browser helpers reuse these IDs on hydration.
  const box = nodes.find((n) => attr(n, "role") === "combobox")
  const list = nodes.find((n) => attr(n, "role") === "listbox")
  if (box && list && !angular) {
    add(box, "aria-controls={instanceId}")
    add(list, "id={instanceId}")
    if (!attr(box, "aria-expanded"))
      add(box, 'aria-expanded="' + (id === "command" ? "true" : "false") + '"')
  }
  if (id === "command")
    for (const item of nodes.filter((n) => attr(n, "role") === "option"))
      add(item, 'aria-selected="false"')
  if (id === "combobox") {
    const options = nodes.filter((n) => attr(n, "role") === "option")
    property(
      "items",
      options.map((n) => attr(n, "data-value")),
      "string[]"
    )
    replace(
      options[0].sourceCodeLocation.startOffset,
      options.at(-1).sourceCodeLocation.endOffset,
      angular
        ? '@for (item of items(); track item) {<div role="option" [attr.data-value]="item" [attr.aria-selected]="item === value()">{{item}}</div>}'
        : '{#each items as item (item)}<div role="option" data-value={item} aria-selected={item === value}>{item}</div>{/each}'
    )
  }
  if (id === "multi-select") {
    const select = find("select")
    bind(select, "name", "name")
    bind(find("input"), "placeholder", "placeholder")
    bind(find("input"), "aria-label", "label")
    property("values", ["en"], "string[]", true)
    add(
      select,
      angular
        ? '#field (input)="updateSelection(field)"'
        : "oninput={(event) => values = Array.from(event.currentTarget.selectedOptions, option => option.value)}"
    )
  }
  if (id === "number-field") {
    const input = find("input")
    const proxy = nodes.find((n) => attr(n, "type") === "hidden")
    property("value", 2, "number", true)
    set(
      proxy,
      "value",
      angular
        ? '#field [value]="value()" (change)="value.set(+field.value)"'
        : "value={value} onchange={(event)=>value = Number(event.currentTarget.value)}"
    )
    bind(proxy, "name", "name")
    bind(input, "aria-valuemin", "min", 1)
    bind(input, "aria-valuemax", "max", 20)
    bind(input, "data-step", "step", 1)
    if (!angular) {
      add(find("label"), "for={instanceId}")
      add(input, "id={instanceId}")
    }
    content(find("label"))
  }
  if (id === "tags-input") {
    bind(root, "data-name", "name", "tags")
    bind(find("input"), "placeholder", "placeholder")
    property("values", ["Design", "Engineering"], "string[]", true)
    add(
      root,
      angular
        ? '[attr.data-tags]="encoded" (tags-change)="updateTags($event)"'
        : "data-tags={JSON.stringify(values)}"
    )
  }
  if (id === "chart") {
    property(
      "data",
      [128, 183, 147, 290, 215, 332].map((value, i) => ({
        label: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"][i],
        value,
      })),
      "{label:string; value:number}[]"
    )
    bind(find("svg"), "aria-label", "label")
    add(
      root,
      angular
        ? '[attr.data-points]="encoded"'
        : "data-points={JSON.stringify(data)}"
    )
  }
  if (id === "sonner") {
    bind(root, "data-title", "title", "Event created")
    bind(
      root,
      "data-description",
      "description",
      "Design review · Friday at 10 AM"
    )
  }
  if (id === "code-block") content(find("code"))
  if (id === "message-scroller")
    content(nodes.find((n) => attr(n, "role") === "log"))
  if (id === "toast") content(find("strong").parentNode)
  if (id === "range-calendar") {
    for (const node of nodes.filter((n) => n.tagName === "input")) {
      const key = attr(node, "name")
      bind(node, "name", key + "Name")
    }
  }
  if (id === "separator")
    bind(
      root,
      "aria-orientation",
      "orientation",
      "horizontal",
      '"horizontal" | "vertical"'
    )
  if (id === "skeleton") bind(root, "style", "style")
  if (
    [
      "dialog",
      "alert-dialog",
      "drawer",
      "sheet",
      "hover-card",
      "popover",
      "context-menu",
      "tooltip",
      "sonner",
      "toast",
    ].includes(id)
  ) {
    const button = find("button")
    const text = button.childNodes[0]
    if (text?.nodeName === "#text" && text.value.trim()) {
      property("trigger", text.value.trim())
      replace(
        text.sourceCodeLocation.startOffset,
        text.sourceCodeLocation.endOffset,
        angular ? "{{trigger()}}" : "{trigger}"
      )
    }
  }

  if (["select", "native-select", "multi-select"].includes(id)) {
    const options = nodes.filter((n) => n.tagName === "option")
    const items = options.map((n) => ({
      value: attr(n, "value"),
      label: n.childNodes[0].value,
    }))
    property(
      "items",
      items,
      id === "select"
        ? "{ value: string; label: string; disabled?: boolean; group?: string }[]"
        : "{ value: string; label: string; disabled?: boolean }[]"
    )
    const group =
      id !== "select"
        ? ""
        : angular
          ? '[attr.data-group]="item.group ?? null" '
          : "data-group={item.group} "
    const selected =
      id === "multi-select"
        ? "values().includes(item.value)"
        : "item.value === value()"
    replace(
      options[0].sourceCodeLocation.startOffset,
      options.at(-1).sourceCodeLocation.endOffset,
      angular
        ? "@for (item of items(); track item.value) {<option " +
            group +
            '[value]="item.value" [selected]="' +
            selected +
            '" [disabled]="!!item.disabled">{{item.label}}</option>}'
        : "{#each items as item (item.value)}<option " +
            group +
            "value={item.value} " +
            (id === "multi-select"
              ? "selected={values.includes(item.value)} "
              : "") +
            "disabled={item.disabled}>{item.label}</option>{/each}"
    )
  }
  if (id === "direction") bind(root, "lang", "lang")
  if (
    !interactive &&
    !inputs.includes(id) &&
    !["progress", "spinner", "separator", "skeleton"].includes(id)
  )
    content(root)
  else if (
    [
      "tabs",
      "command",
      "carousel",
      "toggle-group",
      "navigation-menu",
      "menubar",
      "stepper",
      "sidebar",
      "resizable",
      "dropdown-menu",
      "questionnaire",
      "toggle",
    ].includes(id)
  )
    content(root)
  else if (["dialog", "alert-dialog", "drawer", "sheet"].includes(id))
    content(find("dialog"))
  else if (["popover", "tooltip", "hover-card", "context-menu"].includes(id))
    content(nodes.find((n) => attr(n, "popover") !== undefined))
  else if (id === "data-table") content(find("table"))
  else if (id === "input-otp") {
    const input = find("input")
    slot = true
    const start = input.sourceCodeLocation.endOffset,
      end = root.sourceCodeLocation.endTag.startOffset
    projection = [start, end]
    replace(
      start,
      start,
      angular ? "<ng-content>" : "{#if children}{@render children()}{:else}"
    )
    replace(end, end, angular ? "</ng-content>" : "{/if}")
  }
  if (fw === "html") return { markup, projection, context, props }
  for (const { start, end, value } of changes
    .reverse()
    .sort((a, b) => b.start - a.start))
    markup = markup.slice(0, start) + value + markup.slice(end)
  if (!angular && id === "input")
    markup = markup.replace(
      "oninput={(event) => value = event.currentTarget.value}",
      "oninput={(event) => { value = event.currentTarget.value; attributes.oninput?.(event) }}"
    )
  if (!angular) {
    // Native dialog autofocus runs only when opened, and scroll regions must be keyboard reachable.
    markup = markup.replace(
      /<(button|input)\b[^>]*\bautofocus[^>]*>/g,
      (tag) =>
        "<!-- svelte-ignore a11y_autofocus (focus stays inside the opened dialog) -->\n" +
        tag
    )
    if (
      ["message-scroller", "scroll-area", "dialog", "drawer", "sheet"].includes(
        id
      )
    )
      markup = markup.replace(
        /<div[^>]*tabindex="0"[^>]*>/,
        (tag) =>
          "<!-- svelte-ignore a11y_no_noninteractive_tabindex (keyboard scroll region) -->\n" +
          tag
      )
  }
  const guide = [
    angular
      ? "Import the standalone component and add it to imports. Use <span-" +
        id +
        "> in your template."
      : "Import the default export from ./" +
        id +
        ".svelte. Native attributes and event handlers pass through to the root element.",
    slot
      ? angular
        ? "Project content between the tags to replace the example content."
        : "Pass children to replace the example content."
      : "",
    context
      ? "This is a composable part. Use it inside its parent as shown in the example."
      : "",
    interactive ? "The included browser behavior starts after mounting." : "",
  ]
    .filter(Boolean)
    .join(" ")
  const usage = [
    guide,
    ...Object.entries(props).map(
      ([key, p]) =>
        (p.model ? (angular ? "[(" + key + ")]" : "bind:" + key) : key) +
        " (" +
        p.type +
        ", default " +
        p.value +
        ")."
    ),
  ].join(" ")
  return { props, slot, tag, markup, usage, guide, context }
}
