// Read a small subset of visible markup. Never send raw HTML, CSS, links or
// scripts to the preview. Only text, numeric dimensions and parsed colors leave here.
function label(node, max) {
  const stack = [node]
  let text = ""
  while (stack.length && text.length <= max) {
    const n = stack.pop()
    if (
      ["script", "style", "svg", "template", "noscript"].includes(n.tagName) ||
      n.attrs?.some((a) => a.name === "hidden")
    )
      continue
    if (n.nodeName === "#text") text += n.value.slice(0, max + 1)
    else
      for (let i = (n.childNodes?.length ?? 0) - 1; i >= 0; i--)
        stack.push(n.childNodes[i])
  }
  text = text.replace(/\s+/g, " ").trim()
  return text.length <= max ? text : ""
}

export function collectElements(root) {
  const used = new Set(),
    actions = [],
    tiles = [],
    menus = [],
    controls = new Set()
  let heading, intro
  const stack = [[root]]
  while (stack.length) {
    const [node, parent, parentMenu, hiddenParent] = stack.pop()
    const { tagName: tag } = node
    if (["script", "style", "template", "noscript"].includes(tag)) continue
    const a = Object.fromEntries(
      (node.attrs ?? []).map((attr) => [attr.name, attr.value])
    )
    if (a["aria-controls"] && (tag === "button" || a["aria-haspopup"]))
      for (const id of a["aria-controls"].split(/\s+/)) controls.add(id)
    const hidden = hiddenParent || Object.hasOwn(a, "hidden")
    const classes = (a.class || "").split(/\s+/).filter(Boolean).slice(0, 100)
    const el = { tag, classes, id: a.id, inline: a.style?.slice(0, 512) }
    // Closed menus still carry useful geometry. Never read hidden labels or
    // let a menu link compete with the page's main action.
    let menu = parentMenu
    const explicit =
      ["menu", "listbox"].includes(a.role) ||
      classes.some((c) => /^(?:dropdown-menu|menu-panel|context-menu)$/.test(c))
    if (
      menus.length < 24 &&
      (explicit ||
        (a.id &&
          (Object.hasOwn(a, "hidden") ||
            Object.hasOwn(a, "popover") ||
            controls.has(a.id))))
    ) {
      menu = { panel: el, explicit, items: [] }
      menus.push(menu)
    } else if (
      menu &&
      menu.items.length < 12 &&
      (["button", "a", "option"].includes(tag) ||
        /^(menuitem|option)/.test(a.role || ""))
    ) {
      menu.items.push(el)
    }
    if (!hidden) for (const c of classes) used.add(c)
    let tile = parent
    if (!hidden && !menu) {
      if (tag === "h1" && !heading) heading = { ...el, text: label(node, 150) }
      if (tag === "p" && heading && !intro) {
        const text = label(node, 200)
        if (text.length > 14) intro = { ...el, text }
      }
      if (["a", "button"].includes(tag) || a.role === "button") {
        const text = label(node, 56)
        if (text && actions.length < 120) {
          const item = {
            ...el,
            text,
            variant: a["data-variant"],
            slot: a["data-slot"],
          }
          actions.push(item)
          tile = item
        }
      }
      if (tag === "svg" && tile && !tile.icon) {
        const icon = classes.find((c) => /^lucide-[a-z-]+$/.test(c))
        if (icon) {
          tile.icon = icon.slice(7)
          tile.iconClasses = classes
          tiles.push(tile)
        }
      }
    }
    for (let i = (node.childNodes?.length ?? 0) - 1; i >= 0; i--)
      if (node.childNodes[i].nodeName !== "#text")
        stack.push([node.childNodes[i], tile, menu, hidden])
  }
  const menu =
    menus.find(({ explicit, items }) => explicit && items.length) ??
    menus.find(({ panel, items }) => items.length && controls.has(panel.id))
  if (menu)
    for (const el of [menu.panel, ...menu.items])
      for (const c of el.classes) used.add(c)
  return { used, actions, tiles, heading, intro, menu }
}

export function resolveVars(value, vars) {
  for (let i = 0; i < 5 && value.includes("var("); i++) {
    value = value.replace(
      /var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*))?\)/g,
      (_, name, fallback) => vars.get(name) ?? fallback ?? ""
    )
    if (value.length > 360) return ""
  }
  return value.trim()
}

export function lengthPx(value = "") {
  const single = value.match(/^(-?\d*\.?\d+(?:e\+?\d{1,2})?)(rem|px)$/i)
  if (single)
    return (
      Math.round(Number(single[1]) * (single[2] === "rem" ? 16 : 1) * 100) / 100
    )
  if (value === "0") return 0
  // Only numeric arithmetic. Never evaluate arbitrary CSS expressions.
  const calc = value.match(
    /^calc\(\s*([\d.]+(?:px|rem))\s*([*+-])\s*([\d.]+(?:px|rem)?)\s*\)$/
  )
  if (!calc) return
  const a = lengthPx(calc[1]),
    b = lengthPx(calc[3]) ?? Number(calc[3])
  const result = calc[2] === "*" ? a * b : calc[2] === "+" ? a + b : a - b
  if (Number.isFinite(result) && result >= 0)
    return Math.round(result * 100) / 100
}

export function inspectElements(page, rules, vars, hex) {
  const { used, heading, intro, actions, tiles } = page
  const styles = new Map(),
    steps = new Map(),
    accents = new Set()
  for (const [prop, raw, selector] of rules) {
    if (
      !selector ||
      !/^(?:background(?:-color)?|color|fill|border-radius|font-size|font-weight|padding[\w-]*|gap|(?:min-)?height|margin[\w-]*)$/.test(
        prop
      )
    )
      continue
    for (const part of selector.split(",")) {
      const state = part.match(/:(?:hover|focus-visible)\s*$/)
      const key = part
        .trim()
        .replace(/:(hover|focus-visible)$/, "")
        .replace(/\\([^\s])/g, "$1")
      if (
        !used.has(key.slice(1)) &&
        !(page.menu?.panel.id && key === "#" + page.menu.panel.id) &&
        !/^(?:button|a|body|h1|p|html)$/.test(key)
      )
        continue
      if (!styles.has(key)) styles.set(key, {})
      const v = resolveVars(raw, vars)
      const current = styles.get(key)
      const property = state ? "hover:" + prop : prop
      if (!current[property]) current[property] = v
      if (/^(?:padding|gap|margin)/.test(prop)) {
        const n = lengthPx(v)
        if (n >= 2 && n <= 80) steps.set(n, (steps.get(n) ?? 0) + 1)
      }
    }
  }
  function values(el, interactive = false) {
    const v = { ...styles.get(el.tag) }
    for (const c of el.classes) {
      if (
        /^(?:dark|hover|focus|focus-visible|disabled|group|active|visited|aria-.*):/.test(
          c
        ) &&
        !(interactive && /^(?:hover|focus-visible):/.test(c))
      )
        continue
      Object.assign(v, styles.get("." + c))
    }
    if (el.id) Object.assign(v, styles.get("#" + el.id))
    for (const pair of el.inline?.split(";") ?? []) {
      const [k, value] = pair.split(":")
      if (
        value &&
        /^(?:background(?:-color)?|color|(?:min-)?height|padding|border-radius|font-size|font-weight)$/.test(
          k.trim()
        )
      )
        v[k.trim()] = resolveVars(value, vars)
    }
    return v
  }
  const token = (...names) =>
    names
      .map((n) => hex(resolveVars(vars.get("--" + n) ?? "", vars)))
      .find(Boolean)
  const body = styles.get("body") ?? {}
  const background =
    hex(body["background-color"] || body.background || "") ??
    token(
      "background",
      "color-bg-primary",
      "bgColor-default",
      "geist-background"
    )
  const foreground =
    hex(body.color || "") ??
    token(
      "foreground",
      "color-text-primary",
      "fgColor-default",
      "geist-foreground"
    )
  const brand = token(
    "brand",
    "color-brand",
    "color-accent",
    "primary",
    "color-primary",
    "accent",
    "button-primary-bgColor-rest",
    "hds-color-button-primary-bg",
    "text-bright-accent"
  )
  const radius = (v) => {
    const n = lengthPx(v["border-radius"])
    if (n >= 0) return Math.min(999, Math.round(n))
  }
  const candidates = []
  const bounded = (value, min, max) => {
    const n = lengthPx(value)
    if (n >= min && n <= max) return Math.round(n)
  }
  let menu
  if (page.menu) {
    const panel = values(page.menu.panel)
    const item = values(page.menu.items[0], true)
    menu = {
      radius: bounded(panel["border-radius"], 0, 32),
      padding: bounded(panel.padding, 0, 16),
      itemRadius: bounded(item["border-radius"], 0, 24),
      itemHeight: bounded(item["min-height"] || item.height, 24, 56),
      background:
        hex(panel["background-color"] || panel.background || "") ??
        token("popover"),
      foreground:
        hex(item.color || panel.color || "") ?? token("popover-foreground"),
      hover:
        hex(item["hover:background-color"] || item["hover:background"] || "") ??
        token("accent"),
    }
    if (Object.values(menu).every((v) => v == null)) menu = undefined
  }
  for (const el of actions) {
    const v = values(el)
    const fill = hex(v["background-color"] || v.background || "")
    const classes = el.classes.join(" ")
    if (
      !fill ||
      fill === background ||
      /(?:danger|destructive|disabled|outline|ghost|secondary)/i.test(
        el.variant ?? ""
      )
    )
      continue
    const looksLikeButton =
      /primary|cta|button|btn/i.test(classes) ||
      el.slot === "button" ||
      el.tag === "button"
    if (!looksLikeButton && !/inline-flex|rounded-full/.test(classes)) continue
    if (/search|menu|cookie|skip to/i.test(el.text)) continue
    const score =
      (el.slot === "button" ? 5 : 0) +
      (el.variant === "default" ? 5 : 0) +
      (/primary|cta|button|btn/i.test(classes) ? 3 : 0) +
      (/bg-\[#/.test(classes) ? 6 : 0) +
      (radius(v) !== undefined ? 2 : 0) +
      (el.tag === "button" ? 1 : 0) +
      (fill !== foreground ? 1 : 0)
    candidates.push({ score, el, fill, v })
  }
  const best = candidates.sort((a, b) => b.score - a.score)[0]
  const secondary = actions.find(
    (a) =>
      a.slot === "button" &&
      (a.variant === "outline" || a.variant === "secondary")
  )
  const action = best
    ? {
        text: best.el.text,
        fill: best.fill,
        ink: hex(best.v.color || ""),
        radius: radius(best.v),
        height: lengthPx(best.v.height),
        size: lengthPx(best.v["font-size"]),
        secondary: secondary?.text,
      }
    : undefined
  const cards = []
  for (const tile of tiles) {
    if (
      tile.text.length > 24 ||
      tile.slot === "button" ||
      cards.some((t) => t.icon === tile.icon)
    )
      continue
    const v = values(tile),
      icon = values({ classes: tile.iconClasses })
    const color = hex(icon.color || "")
    if (!color || radius(v) === undefined) continue
    cards.push({ text: tile.text, icon: tile.icon, color, radius: radius(v) })
    if (cards.length === 6) break
  }
  for (const c of used) {
    if (!/^(?:text|bg|fill|stroke)-/.test(c)) continue
    const v = styles.get("." + c)
    const value = hex(v?.color || v?.["background-color"] || v?.fill || "")
    if (value && ![background, foreground].includes(value)) accents.add(value)
  }
  const typography = (el) => {
    if (!el?.text) return
    const v = values(el)
    return {
      text: el.text,
      size: lengthPx(v["font-size"]),
      weight: Number(v["font-weight"]) || undefined,
      color: hex(v.color || ""),
    }
  }
  return {
    action,
    controlRadius: bounded(
      resolveVars(vars.get("--radius") || "", vars),
      0,
      24
    ),
    menu,
    brand,
    background,
    foreground,
    muted: token("muted-foreground", "color-text-tertiary", "fgColor-muted"),
    surface: token("secondary", "color-bg-secondary", "bgColor-muted"),
    border: token("border", "color-border-primary", "borderColor-default"),
    steps: [...steps]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([v]) => v)
      .sort((a, b) => a - b),
    accents: [...accents].slice(0, 12),
    heading: typography(heading),
    intro: typography(intro),
    tiles: cards,
  }
}
