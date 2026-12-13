import { border, check, col, demo, icon, input, row, spin } from "./shared.mjs"

const variants = [
  "default",
  "outline",
  "secondary",
  "ghost",
  "destructive",
  "link",
]
const sizes = ["xs", "sm", "default", "lg"]
const save = icon("Bookmark")
const plus = icon()
const segment = (attrs = "", items = ["B", "I", "U"]) =>
  '<ToggleGroup aria-label="Formatting" ' +
  attrs +
  ">" +
  items
    .map(
      (label, i) =>
        '<Button variant="ghost" type="button" aria-pressed="' +
        (i === 0) +
        '" aria-label="' +
        label +
        '">' +
        label +
        "</Button>"
    )
    .join("") +
  "</ToggleGroup>"
const badge = (label, attr = "") => "<Badge " + attr + ">" + label + "</Badge>"
const spinner = '<Spinner aria-label="Loading"/>'
const kbd = "<Kbd>⌘</Kbd><Kbd>K</Kbd>"
const cap = (s) => s[0].toUpperCase() + s.slice(1)
export default {
  button: {
    ...Object.fromEntries(
      variants.map((v) => [
        v,
        '<Button variant="' + v + '">' + cap(v) + "</Button>",
      ])
    ),
    size: row(
      ...sizes.map((size, i) =>
        row(
          '<Button size="' +
            size +
            '" variant="outline">' +
            ["Extra Small", "Small", "Default", "Large"][i] +
            "</Button>",
          '<Button variant="outline" aria-label="Open" size="icon' +
            (size === "default" ? "" : "-" + size) +
            '">' +
            icon("ArrowUpRight") +
            "</Button>"
        )
      )
    ),
    icon:
      '<Button variant="outline" size="icon" aria-label="Add">' +
      plus +
      "</Button>",
    "with-icon": "<Button>" + plus + " New branch</Button>",
    rounded:
      '<Button style="border-radius:999px" size="icon" aria-label="Add">' +
      plus +
      "</Button>",
    spinner: row(
      "<Button disabled>" + spin + " Please wait</Button>",
      '<Button variant="outline" disabled>' + spin + " Saving</Button>"
    ),
    "group-demo":
      '<ButtonGroup aria-label="Message actions"><Button variant="outline">Archive</Button><Button variant="outline">Report</Button><Button variant="outline">Delete</Button></ButtonGroup>',
    render:
      '<form action="#destination"><Button type="submit" variant="link">Open destination ↗</Button></form>',
    aschild:
      '<form action="#account"><Button type="submit" variant="outline">Account ↗</Button></form>',
  },
  badge: {
    variants: row(...variants.map((v) => badge(cap(v), 'variant="' + v + '"'))),
    icon: row(
      badge(check + " Verified"),
      badge(plus + " New", 'variant="secondary"')
    ),
    spinner: badge(spin + " Processing", 'variant="outline"'),
    link:
      '<a href="#usage" style="color:inherit">' +
      badge("Documentation ↗", 'variant="link"') +
      "</a>",
    colors: row(
      ...["#047857", "#2563eb", "#7c3aed", "#c2410c"].map((color, i) =>
        badge(
          ["Active", "In review", "Draft", "Pending"][i],
          'style="background:' + color + ';color:white"'
        )
      )
    ),
  },
  toggle: {
    outline:
      '<Toggle variant="outline" aria-label="Bookmark">' + save + "</Toggle>",
    text: "<Toggle>" + save + " Bookmark</Toggle>",
    sizes: row(
      ...["sm", "default", "lg"].map(
        (size) =>
          '<Toggle variant="outline" size="' +
          size +
          '">' +
          save +
          " Save</Toggle>"
      )
    ),
    disabled:
      '<Toggle disabled variant="outline">' + save + " Bookmark</Toggle>",
  },
  "toggle-group": {
    outline: segment('data-variant="outline" data-multiple="true"'),
    sizes: col(
      ...[24, 32, 36].map((h) =>
        segment('data-variant="outline"').replaceAll(
          "<Button ",
          '<Button style="height:' + h + 'px" '
        )
      )
    ),
    spacing: segment('data-spaced="" data-variant="outline"'),
    vertical: segment(
      'data-spaced="" aria-orientation="vertical" data-variant="outline"',
      ["Left", "Center", "Right"]
    ),
    disabled: segment().replaceAll("<Button ", "<Button disabled "),
    "font-weight-selector": segment('data-variant="outline"', [
      "Light",
      "Regular",
      "Bold",
    ])
      .replace(">Light<", '><span style="font-weight:300">Light</span><')
      .replace(">Bold<", "><b>Bold</b><"),
  },
  kbd: {
    group: row(kbd, "<span>or</span>", "<Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>"),
    button:
      '<Button variant="outline" type="button">Save <Kbd>⌘</Kbd><Kbd>S</Kbd></Button>',
    tooltip: '<span title="Open search">' + kbd + "</span>",
    "input-group": row(input("Search…"), kbd),
  },
  spinner: {
    custom:
      '<Spinner style="width:28px;height:28px;color:#2563eb;stroke-width:3"/>',
    size: row(
      ...[12, 16, 24, 32].map(
        (n) => '<Spinner style="width:' + n + "px;height:" + n + 'px"/>'
      )
    ),
    button:
      '<Button variant="outline" type="button" disabled>' +
      spinner +
      " Loading</Button>",
    badge: '<Badge variant="outline">' + spinner + " Syncing</Badge>",
    "input-group": row(input("Checking domain…"), spinner),
    empty: col(
      row(spinner),
      '<strong style="text-align:center">Processing files</strong>',
      '<span style="text-align:center">Please wait a moment.</span>'
    ),
  },
  progress: {
    label: col(
      '<Label htmlFor="upload">Uploading files · 72%</Label><Progress id="upload" value={72}/>'
    ),
    controlled: demo(
      col(
        '<Progress aria-label="Completion" value={35}/>',
        '<Slider aria-label="Completion" defaultValue={35}/><output>35%</output>'
      ),
      'root.querySelector("input")!.addEventListener("input",event=>{const value=(event.target as HTMLInputElement).valueAsNumber;root.querySelector("progress")!.value=value;root.querySelector("output")!.value=value+"%"},{signal})'
    ),
  },
}
