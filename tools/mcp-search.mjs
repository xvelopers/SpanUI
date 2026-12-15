import { isAdapter, defaultFramework } from "../components/frameworks.ts"

// Phrases agents use for controls whose catalog names differ.
const aliases = {
  accordion: "faq disclosure",
  "alert-dialog": "confirm confirmation delete destructive prompt",
  attachment: "file preview upload",
  avatar: "user photo initials",
  bubble: "chat message",
  carousel: "slideshow image gallery",
  chart: "graph analytics visualization",
  "color-picker":
    "colorpicker colour picker hex rgb color input swatch native opacity eyedropper circle",
  combobox:
    "search searchable dropdown select autocomplete typeahead filter options",
  command: "command palette spotlight shortcut search cmd ctrl k",
  "data-table":
    "datagrid grid sortable searchable filterable pagination sorting filtering",
  "date-picker": "datepicker date input popup",
  dialog: "modal popup",
  drawer: "bottom sheet swipe",
  "dropdown-menu": "actions menu kebab overflow",
  "input-otp": "pin two factor 2fa one time password passcode",
  kbd: "keyboard shortcut hotkey",
  "message-scroller": "chat history infinite scroll",
  "multi-select":
    "multiselect multiple searchable dropdown chips filter options",
  "navigation-menu": "navbar header links",
  "number-field": "numeric input counter spinner",
  progress: "progress bar loading",
  questionnaire: "survey multi step form wizard",
  "range-calendar": "date range picker start end dates",
  "segmented-control":
    "selectbutton segmented buttons single multiple choice radio checkbox pills",
  select: "dropdown options single choice",
  sheet: "side panel slide over",
  sidebar: "side navigation",
  skeleton: "loading placeholder shimmer",
  sonner: "global stacked notifications toast queue promise",
  spinner: "loading loader busy",
  stepper: "wizard multi step form",
  switch: "toggle setting boolean",
  "tags-input": "chips freeform keywords",
  toast: "snackbar notification local",
  tooltip: "hover help hint",
  trace: "agent reasoning activity timeline",
  login: "authentication signin",
  signup: "registration register create account",
  "layout-01": "application shell collapsible sidebar navigation header",
  "layout-02":
    "resizable split layout side panel left right three columns master detail nested inspector record list",
  "layout-03":
    "block page movable sections draggable blocks layout dashboard workspace project detail",
  "form-registration":
    "validation cross field password confirmation signup form",
  "form-bug-report": "file validation screenshot image upload attachment",
  "form-contact": "native forms contact message submit",
  "form-invites": "dynamic fields repeatable list arrays",
  "form-account": "async server validation availability errors",
  "form-onboarding": "conditional multi step form wizard",
  "form-checkout": "shipping address checkout postal code",
  "form-profile": "profile settings input controlled model",
  authentication: "login signin",
  tasks: "todo task list",
  rtl: "right to left",
}

function normalize(text) {
  return text
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .replace(/\b(sign|log)[ -]in\b/g, "login")
    .replace(/\bsign[ -]up\b/g, "signup")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
}

const ignored = new Set(
  "a an and are as at by can component for from html i in is it me my need of on or please react show that the to use svelte angular vue want with you".split(
    " "
  )
)

function terms(text) {
  return new Set(
    normalize(text)
      .split(" ")
      .filter(Boolean)
      .filter((word) => !ignored.has(word))
      .map((word) => (word.length > 4 ? word.replace(/s$/, "") : word))
  )
}

export function search(
  index,
  { query, kind, framework = defaultFramework, limit = 5 },
  { blocks = {}, pages = {} } = {}
) {
  const phrase = normalize(query)
  if (!phrase) return []
  const words = terms(query)
  const matches = []
  function rank(name, type, description, details, examples = []) {
    if (kind && kind !== type) return
    if (!isAdapter(framework) && type !== "component") return
    const label = normalize(name)
    const keywords = aliases[name] ?? aliases[name.replace(/-\d+$/, "")] ?? ""
    const fields = [
      terms(name),
      terms(keywords),
      terms(description),
      terms(details),
    ]
    const variants = examples
      .map(({ suffix, title }) => {
        const tags = terms(title + " " + suffix)
        return {
          suffix,
          hits: [...words].filter((word) => tags.has(word)).length,
        }
      })
      .filter((v) => v.hits)
      .sort((a, b) => b.hits - a.hits)
    let score = phrase === label ? 10000 : 0
    if (words.has(label)) score += 4
    // Prefer a component's primary synonym for a query such as "modal".
    if (words.has(keywords.split(" ")[0])) score += 5
    for (const word of words) {
      const i = fields.findIndex((field) => field.has(word))
      if (i !== -1) score += [10, 8, 6, 2][i]
      else if (
        word.length >= 3 &&
        label.split(" ").some((s) => s.startsWith(word))
      )
        score += 4
    }
    score += (variants[0]?.hits ?? 0) * 3
    if (score) {
      const result = { name, kind: type, description }
      if (variants.length)
        result.variants = variants.slice(0, 3).map((v) => v.suffix)
      matches.push({ score, result })
    }
  }
  for (const [name, entry] of Object.entries(index)) {
    rank(
      name,
      "component",
      entry.description,
      entry.usage,
      entry[framework].examples
    )
  }
  for (const [type, group] of [
    ["block", blocks],
    ["page", pages],
  ]) {
    for (const [name, item] of Object.entries(group)) {
      rank(name, type, item.title, item.parts.join(" "))
    }
  }
  return matches
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ result }) => result)
}
