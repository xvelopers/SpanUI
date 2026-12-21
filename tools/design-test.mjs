import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { strFromU8, unzipSync } from "fflate"
import { designs } from "../src/lib/designs.ts"
import { designApi, extract, publicUrl } from "../scripts/design-api.mjs"
import { isPublic } from "../scripts/design-local.mjs"
import { decode, encode, initial, themeCSS } from "../src/lib/create-theme.ts"

const site = "https://example.com"
const fixture =
  '<link rel="stylesheet" href="./test.css"><style>body{background:#fff;font-family:Inter}</style>'
const css =
  ":root{--accent:#5a32ec;--weight:300}button{background:var(--accent);border-radius:0.5rem;padding:8px 16px}"
const reply = (value, type = "text/html") =>
  new Response(value, { headers: { "Content-Type": type } })
const data = await extract("example.com", async (url, options) => {
  assert.equal(options.redirect, "manual")
  if (url.pathname === "/") return reply(fixture)
  assert.equal(url.href, site + "/test.css")
  return reply(css, "text/css")
})
assert.deepEqual(data.palette, ["#5A32EC", "#FFFFFF"])
assert.equal(data.typeface, "Inter")
assert.equal(data.radius, 8)
assert.deepEqual(data.spacing, [8, 16])
// Utility libraries ship many unused colors. A link styled as a button and
// the card it's displayed next to need independent radii.
const reference = await extract("http://example.com", async (url) => {
  assert.equal(url.protocol, "https:")
  return reply(`<style>
    :root{--primary:#171717;--spacing:.25rem;--radius:.625rem;--unused:#f00}
    .pill{border-radius:3.40282e38px}
    .cta{height:calc(var(--spacing)*14);background-color:#fad14d}
    .card{padding:calc(var(--spacing)*5);border-radius:calc(var(--radius) + 12px)}
    .purple{color:#9810fa}.title{font-size:4.5rem;font-weight:700}
    .panel{border-radius:1rem;padding:6px;background:#fff}
    .entry{color:#14121f;border-radius:12px;min-height:calc(var(--spacing)*11)}
    .hover\\:soft:hover{background:#f5f5f4}
    </style>
    <button aria-controls="products">Products</button>
    <div hidden id="products" class="panel">
      <a class="entry hover:soft">Hidden link</a>
    </div>
    <h1 class="title">Practice tests</h1>
    <a class="card"><svg class="lucide-book-open purple"></svg>Reading</a>
    <a data-slot="button" class="cta pill">Start practice</a>`)
})
assert.equal(reference.palette[0], "#FAD14D")
assert.equal(reference.details.heading.size, 72)
assert.equal(reference.details.action.height, 56)
assert.equal(reference.radius, 999)
assert.deepEqual(reference.spacing, [6, 20])
assert.equal(reference.details.controlRadius, 10)
assert.deepEqual(reference.details.menu, {
  radius: 16,
  padding: 6,
  itemRadius: 12,
  itemHeight: 44,
  background: "#FFFFFF",
  foreground: "#14121F",
  hover: "#F5F5F4",
})
assert.doesNotMatch(JSON.stringify(reference), /Hidden link/)
assert.deepEqual(reference.details.tiles, [
  { text: "Reading", icon: "book-open", color: "#9810FA", radius: 22 },
])
const imported = {
  ...initial,
  imported: {
    mode: "Light",
    height: 56,
    cardRadius: 22,
    buttonRadius: 999,
    foreground: "#171717",
  },
}
assert.deepEqual(decode(encode(imported)), imported)
const legacy = themeCSS(decode(encode(imported)))
assert.match(legacy, /--btn-radius: 999px/)
assert.doesNotMatch(legacy, /--radius: 999px/)
const extended = {
  ...imported,
  imported: {
    ...imported.imported,
    controlRadius: 10,
    menu: reference.details.menu,
  },
}
assert.deepEqual(decode(encode(extended)), extended)
const invalid = encode(extended)
  .replace("#F5F5F4", "bad;css")
  .replace(/\.44$/, ".99")
assert.equal(decode(invalid).imported.menu.hover, undefined)
assert.equal(decode(invalid).imported.menu.itemHeight, undefined)
assert.match(themeCSS(decode(encode(imported))), /border-radius: 22px/)
assert.equal(
  decode(encode(imported).replace("#171717", "red;bad")).imported.foreground,
  undefined
)
for (const input of [
  "file:///tmp",
  "https://127.0.0.1",
  "https://localhost",
  "https://example.com:8443",
  "https://u:p@example.com",
  "https://[::1]",
])
  assert.throws(() => publicUrl(input))
for (const ip of [
  "10.0.0.1",
  "127.0.0.1",
  "169.254.169.254",
  "192.168.1.1",
  "::1",
])
  assert.equal(isPublic(ip), false)
assert.equal(publicUrl("http://example.com/a").href, "https://example.com/a")
await assert.rejects(
  extract(site, async () => Response.redirect("https://127.0.0.1/")),
  /public HTTPS/
)
await assert.rejects(
  extract(site, async () => reply("<div></div>")),
  /No usable/
)
await assert.rejects(
  extract(site, async () => reply("x".repeat(1600001))),
  /too large/
)
const req = () =>
  new Request(site, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: site }),
  })
assert.equal(
  (
    await designApi(req(), undefined, {
      limit: async () => ({ success: false }),
    })
  ).status,
  429
)
console.log("PASS design extraction, redirects, size and rate limits")

export async function checkDesign(browser, base) {
  const page = await browser.newPage()
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  const sitemap = await (await fetch(base + "/sitemap.xml")).text()
  const descriptions = new Set()
  for (const d of [null, ...designs]) {
    const path = d ? "/design/" + d.domain : "/design"
    const text = await (await fetch(base + path)).text()
    assert.ok(sitemap.includes(path + "</loc>"))
    assert.equal(text.match(/<h1[ >]/g)?.length, 1)
    const description = text.match(
      /<meta name="description" content="([^"]+)"/
    )?.[1]
    assert.ok(description && !descriptions.has(description))
    descriptions.add(description)
    const social = new URL(
      text.match(/<meta property="og:image" content="([^"]+)"/)[1]
    )
    assert.equal(
      social.pathname,
      "/design-cards/" + (d?.domain ?? "gallery") + ".png"
    )
    const png = Buffer.from(
      await (await fetch(base + social.pathname)).arrayBuffer()
    )
    assert.equal(png.readUInt32BE(16), 1200)
    assert.equal(png.readUInt32BE(20), 630)
    const schema = JSON.parse(
      text.match(
        /<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/s
      )[1]
    )
    assert.equal(schema["@type"], d ? "BreadcrumbList" : "ItemList")
    assert.equal(schema.itemListElement.length, d ? 3 : designs.length)
    if (!d) continue
    assert.ok(text.includes("data-nosnippet"))
    assert.ok(text.includes("<title>" + d.name + " design system"))
    assert.ok(text.includes('rel="canonical"') && text.includes(path + '"'))
    assert.ok(text.includes(d.palette[0]))
  }
  await page.goto(base + "/design")
  for (const width of [320, 390, 768, 1024, 1130, 1200, 1280, 1366]) {
    await page.setViewportSize({ width, height: 820 })
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      ),
      "Gallery overflow " + width
    )
  }
  const button = (name, root = page) =>
    root.getByRole("button", { name, exact: true })
  await button("Payments").click()
  assert.equal(await page.locator("main h3").count(), 1)
  await page.getByRole("link", { name: "Stripe", exact: true }).click()
  await page.getByRole("heading", { name: "Stripe design system" }).waitFor()
  const sample = page.locator("#design-preview")
  const components = page.getByRole("tab", { name: "Component preview" })
  const website = page.getByRole("tab", { name: "Website preview" })
  await sample.getByText("Contribution history").waitFor()
  const backdrop = (root) =>
    root.evaluate((el) => getComputedStyle(el).backgroundImage)
  assert.equal(await backdrop(sample), "none")
  assert.equal(await components.getAttribute("aria-selected"), "true")
  await sample.getByText("Add $100").click()
  await components.press("ArrowRight")
  await sample.getByText("Gross volume").waitFor()
  await website.press("ArrowLeft")
  await sample.getByText("$1,950.00").waitFor()
  await button("Dark mode").click()
  const file = async (locator) => {
    const pending = page.waitForEvent("download")
    await locator.click()
    return readFile(await (await pending).path())
  }
  const guide = await file(
    page.getByRole("link", { name: "DESIGN.md", exact: true })
  )
  assert.match(guide.toString(), /#533AFD.*Dark mode/)
  const zip = unzipSync(await file(button("React ZIP")))
  assert.equal(JSON.parse(strFromU8(zip["preset.json"])).mode, "Dark")
  assert.ok(strFromU8(zip["spanui/theme.css"]).includes("#533AFD"))
  await page.getByRole("link", { name: "Customize", exact: true }).click()
  await page.waitForFunction(() =>
    getComputedStyle(document.querySelector("#create-preview"))
      .getPropertyValue("--primary")
      .includes("#533AFD")
  )
  assert.equal(await backdrop(page.locator("#create-preview")), "none")
  const editor = page.locator(".cr-advanced")
  const swatches = [
    ["Background", "background", "#1a1928"],
    ["Text color", "foreground", "#f9f8f2"],
    ["Muted text", "muted-foreground", "#bcbac9"],
    ["Primary button text", "primary-foreground", "#533afd"],
    ["Border color", "border", "#4d495f"],
    ["Card background", "card", "#292838"],
  ]
  await editor.locator("summary").click()
  for (const [label, token, color] of swatches) {
    await button(label).click()
    const field = page.getByRole("textbox", {
      name: label + " hex",
      exact: true,
    })
    await field.fill(color)
    await field.press("Enter")
    await button(label).click()
    await page.waitForFunction(
      ([key, value]) =>
        getComputedStyle(document.querySelector("#create-preview"))
          .getPropertyValue("--" + key)
          .trim() === value,
      [token, color]
    )
  }
  await editor.getByText(/Low contrast/).waitFor()
  const advancedURL = page.url()
  const current = decode(new URL(advancedURL).searchParams.get("preset"))
  assert.equal(current.imported.buttonRadius, 4)
  assert.deepEqual(
    current.overrides,
    Object.fromEntries(swatches.map(([, key, color]) => [key, color]))
  )
  assert.equal(
    decode(encode(current).replace("#292838", "red;bad")).overrides.card,
    undefined
  )
  await page.reload({ waitUntil: "networkidle" })
  await page.waitForFunction(
    () =>
      getComputedStyle(
        document.querySelector(
          "#create-preview .ui-button[data-variant=default]"
        )
      ).color === "rgb(83, 58, 253)"
  )
  await button("Get Code", page.locator(".cr-rail")).click()
  const updated = unzipSync(await file(button("Download ZIP")))
  const exported = strFromU8(updated["spanui/theme.css"])
  for (const [, key, color] of swatches)
    assert.ok(exported.includes("--" + key + ": " + color + ";"))
  await button("Close", page.getByRole("dialog", { name: "Get Code" })).click()
  if (!(await editor.evaluate((el) => el.open)))
    await editor.locator("summary").click()
  await button("Automatic primary button text").click()
  await editor.getByText(/Button contrast/).waitFor()
  await button("Reset card background").click()
  assert.equal(
    decode(new URL(page.url()).searchParams.get("preset")).overrides.card,
    undefined
  )
  await button("Reset theme").click()
  assert.equal(new URL(page.url()).searchParams.get("preset"), encode(initial))
  console.log(
    "PASS advanced theme colors, contrast warnings, preset reload, ZIP and reset"
  )
  await page.goto(base + "/design")
  await page.route("**/api/extract-theme", (route) =>
    route.fulfill({ json: reference })
  )
  await page.getByLabel("Website URL").fill("example.com")
  await button("Extract").click()
  await page
    .getByRole("heading", { name: "example.com design system" })
    .waitFor()
  assert.ok(
    (
      await page
        .getByRole("link", { name: "Customize", exact: true })
        .getAttribute("href")
    ).includes("%23FAD14D")
  )
  await sample.getByText("Payout settings").waitFor()
  assert.equal(await sample.locator(".cr-grid > .ui-card").count(), 6)
  assert.deepEqual(
    await sample.getByText("Save settings").evaluate((el) => {
      const s = getComputedStyle(el)
      return [
        s.backgroundColor,
        s.borderRadius,
        s.height,
        getComputedStyle(el.closest(".ui-card")).borderRadius,
      ]
    }),
    ["rgb(250, 209, 77)", "999px", "56px", "22px"]
  )
  for (const width of [320, 390, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 820 })
    for (const area of [
      page.getByRole("tablist", { name: "Interactive preview" }),
      sample,
    ]) {
      assert.ok(
        await area.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        "Preview overflow " + width
      )
    }
  }
  await sample.getByText("Save settings").click()
  await sample.getByText("Settings saved").waitFor()
  await website.click()
  await sample.getByText("Reading", { exact: true }).click()
  await sample.getByText(/22px corners/).waitFor()
  assert.deepEqual(
    await sample.getByText("Start practice", { exact: true }).evaluate((el) => {
      const s = getComputedStyle(el)
      return [s.backgroundColor, s.borderRadius, s.height]
    }),
    ["rgb(250, 209, 77)", "999px", "56px"]
  )
  await components.click()
  await sample.getByText("Settings saved").waitFor()
  const href = await page
    .getByRole("link", { name: "Customize", exact: true })
    .getAttribute("href")
  const link = new URL(href, base)
  const extracted = decode(link.searchParams.get("preset"))
  assert.deepEqual(extracted.imported.menu, reference.details.menu)
  const menuZip = unzipSync(await file(button("React ZIP")))
  assert.match(strFromU8(menuZip["spanui/theme.css"]), /min-height: 44px/)
  await button("Try another URL").click()
  await page.getByLabel("Website URL").waitFor()
  for (const framework of ["react", "vue"]) {
    link.searchParams.set("framework", framework)
    for (const demo of ["dropdown-menu", "context-menu"]) {
      link.searchParams.set("preview", demo)
      await page.goto(link.href)
      const frame = page.frameLocator("#create-preview iframe")
      await frame.locator("style#create-theme").waitFor({ state: "attached" })
      await frame
        .locator("button")
        .first()
        .click({
          button: demo === "context-menu" ? "right" : "left",
        })
      const menu = frame.locator(`.ui-${demo}-panel:popover-open`).first()
      await menu.waitFor()
      const row = menu.getByRole("menuitem").first()
      await row.hover()
      assert.deepEqual(
        await row.evaluate((el) => {
          const item = getComputedStyle(el)
          const panel = getComputedStyle(el.closest("[popover]"))
          return [
            panel.borderRadius,
            panel.padding,
            item.borderRadius,
            item.minHeight,
            item.backgroundColor,
          ]
        }),
        ["16px", "6px", "12px", "44px", "rgb(245, 245, 244)"]
      )
      await page.keyboard.press("Escape")
      await menu.waitFor({ state: "hidden" })
    }
  }
  assert.deepEqual(errors, [])
  await page.close()
  console.log("PASS brand studies, metadata, gallery, theme import and ZIP")
}
