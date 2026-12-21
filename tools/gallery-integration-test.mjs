import { frameworkIds } from "../components/frameworks.ts"
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { chromium } from "playwright-core"

const base = process.env.PREVIEW_URL || "http://127.0.0.1:4000"
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
})
const page = await browser.newPage()
const dir = new URL("../public/standalone/", import.meta.url)
const { converted } = JSON.parse(await readFile(new URL("index.json", dir)))
const sidebar = page.getByRole("navigation", { name: "Documentation" })
const components = sidebar.getByRole("region", { name: "Components" })
const toggle = (name) =>
  components.getByRole("button", { name, exact: true, disabled: false })
async function checkFrameworkSwitcher() {
  const brand = page.getByRole("group", { name: "SpanUI", exact: true })
  const home = brand.getByRole("link", { name: "SpanUI" })
  const trigger = brand.getByRole("button", { name: /Switch framework/ })
  const menu = brand.getByRole("menu")
  const topic = "/docs/layouts/react/sidebar-header?color=violet#usage"
  await page.goto(base + topic)
  async function checkBrand(name) {
    assert.equal(await home.innerText(), "SpanUI")
    assert.equal(await trigger.innerText(), name)
    const control = await brand.boundingBox()
    const link = await home.boundingBox()
    const select = await trigger.boundingBox()
    assert.ok(control.width <= 155 && control.height <= 36)
    assert.ok(
      Math.abs(link.y + link.height / 2 - (select.y + select.height / 2)) < 2
    )
    const logo = trigger.locator("[data-framework]")
    assert.equal(await logo.getAttribute("data-framework"), name.toLowerCase())
    const icon = await logo.boundingBox()
    assert.ok(icon && icon.width > 0 && icon.width <= 16)
    assert.ok(
      icon.x >= select.x && icon.x + icon.width < select.x + select.width
    )
    return select.width
  }
  const reactWidth = await checkBrand("React")
  await trigger.click()
  await menu.waitFor()
  assert.equal(await menu.getByRole("menuitem").count(), frameworkIds.length)
  assert.ok((await menu.boundingBox()).width <= 140)
  for (const id of frameworkIds) {
    const mark = menu.locator('[data-framework="' + id + '"]')
    await mark.evaluate(async (el) => {
      const url = getComputedStyle(el).backgroundImage.slice(5, -2)
      const image = new Image()
      image.src = url
      await image.decode()
    })
    assert.ok((await mark.boundingBox()).width <= 16)
  }
  const active = menu.locator('[role="menuitem"][aria-current="true"]')
  assert.match(await active.innerText(), /^React$/)
  await menu.getByRole("menuitem", { name: /^Vue$/ }).click()
  await page.waitForURL(base + topic.replace("/react/", "/vue/"))
  await page
    .getByRole("button", { name: /Switch framework, currently Vue/ })
    .waitFor()
  assert.equal(await checkBrand("Vue"), reactWidth)
  await trigger.press("ArrowDown")
  assert.match(await active.innerText(), /^Vue$/)
  await page.keyboard.press("Home")
  await page.keyboard.press("Enter")
  await page.waitForURL(base + topic)
  await menu.waitFor({ state: "hidden" })
  await home.click()
  await page.waitForURL(base + "/")
  await menu.waitFor({ state: "hidden" })
  console.log(
    "PASS brand home link, framework switch, keyboard, query and fragment"
  )
}
async function checkSidebar(fw) {
  const prefix = "/docs/components/" + fw + "/"
  const ids = () =>
    components
      .locator("a")
      .evaluateAll((links) =>
        links.map((link) => link.pathname.split("/").pop())
      )
  const selected = components.locator('a[aria-current="page"]')
  await page.goto(base + prefix + "multi-select")
  await selected.waitFor()
  for (const section of [
    components,
    sidebar.getByRole("region", { name: "Layouts" }),
  ]) {
    for (const [name, icon] of [
      ["Grouped", "list-tree"],
      ["A–Z", "arrow-down-az"],
    ]) {
      const button = section.getByRole("button", { name, exact: true })
      await button.locator("svg.lucide-" + icon).waitFor()
      assert.ok(await button.getAttribute("title"))
      assert.equal(await button.innerText(), "")
    }
  }
  assert.equal(await toggle("Grouped").getAttribute("aria-pressed"), "true")
  assert.equal(await toggle("Selection").getAttribute("aria-expanded"), "true")
  assert.deepEqual((await ids()).sort(), converted)

  // Open a separate family by keyboard. Only manual expansions should persist.
  await toggle("Data Display").press("Space")
  await toggle("Card parts").press("Enter")
  const title = components.getByRole("link", { name: "Card Title" })
  await title.waitFor()
  await page.reload()
  await title.waitFor()
  await title.click()
  await page.waitForURL("**" + prefix + "card-title")
  assert.equal(await toggle("Selection").getAttribute("aria-expanded"), "false")
  assert.equal(await selected.getAttribute("href"), prefix + "card-title")
  await toggle("Card parts").click()
  await toggle("Data Display").click()

  await toggle("A–Z").click()
  await page.reload()
  await components.getByRole("button", { name: "A–Z", pressed: true }).waitFor()
  assert.deepEqual(await ids(), converted)
  assert.equal(await components.getByRole("link").count(), converted.length)
  await toggle("Grouped").click()
  await title.waitFor()

  // Search must still reach a part hidden behind two closed disclosures.
  const target = prefix + "dropdown-menu-checkbox-item"
  const part = components.locator('a[href="' + target + '"]')
  assert.ok(await part.isHidden())
  await page.getByRole("button", { name: "Search documentation" }).click()
  const modal = page.getByRole("dialog")
  await modal.getByRole("combobox").fill("Dropdown Menu Checkbox Item")
  await modal.locator('a[href="' + target + '"]').click()
  await page.waitForURL("**" + target)
  await part.waitFor()
  assert.equal(await selected.getAttribute("href"), target)
  for (const name of ["Overlays", "Dropdown Menu parts"])
    assert.equal(await toggle(name).getAttribute("aria-expanded"), "true")
  console.log(
    "PASS",
    fw,
    "grouped sidebar, nesting, persistence, A–Z and search"
  )
}
await page.addInitScript(() => {
  Object.defineProperty(navigator, "clipboard", {
    value: {
      write: async ([item]) => {
        window.lastCopy = await (await item.getType("text/plain")).text()
      },
      writeText: async (text) => {
        window.lastCopy = text
      },
    },
  })
})
try {
  await checkFrameworkSwitcher()
  for (const fw of ["vue", "react"]) {
    await page.goto(base + "/standalone/" + fw)
    await page.getByRole("searchbox").waitFor()
    // The static gallery renders before React saves the framework preference.
    await page.waitForFunction(
      (name) => localStorage.getItem("spanui:framework") === name,
      fw
    )
    for (const route of ["theming", "mcp"]) {
      if (route === "theming") {
        await page.getByRole("button", { name: "Search documentation" }).click()
        const search = page.getByRole("dialog")
        await search.getByRole("combobox").fill("Theming")
        await search.locator('a[href="/docs/theming"]').click()
      } else {
        await page.locator('header nav a[href="/docs/mcp"]').click()
      }
      await page.waitForURL("**/docs/" + route)
      await page.reload()
      const links = [
        "/standalone/" + fw,
        fw === "vue" ? "/blocks/vue" : "/blocks",
        "/blog",
      ]
      for (const link of links)
        await page
          .locator('header nav a[href="' + link + '"]')
          .waitFor({ timeout: 5000 })
      assert.equal(await page.locator('header nav a[href^="/docs/forms/"]').count(), 0)
      await sidebar.locator('a[href="/docs/forms/' + fw + '"]').waitFor()
      await toggle("Actions").click()
      await page
        .locator('aside a[href="/docs/components/' + fw + '/button"]')
        .first()
        .waitFor()
      await toggle("Actions").click()
      await page.getByRole("button", { name: "Search documentation" }).click()
      const modal = page.getByRole("dialog")
      await modal.getByRole("combobox").fill("Forms")
      await modal.locator('a[href="/docs/forms/' + fw + '"]').waitFor()
      await modal.getByRole("combobox").fill("Button")
      await modal
        .locator('a[href="/docs/components/' + fw + '/button"]')
        .first()
        .waitFor()
      await page.keyboard.press("Escape")
    }
    console.log("PASS", fw, "shared navigation, reload, sidebar and search")
    await checkSidebar(fw)
    await page.goto(base + "/standalone/" + fw + "?color=violet")
    const sections = page.locator('[data-slot="standalone-preview"]')
    await sections.first().waitFor()
    assert.equal(await sections.count(), converted.length)
    const copies = await sections.evaluateAll(async (nodes) => {
      // Avoid interacting with the OS clipboard. Check every source against its preview.
      const results = []
      for (const node of nodes) {
        node.scrollIntoView({ block: "center", behavior: "instant" })
        const wait = async (fn) => {
          const until = performance.now() + 6000
          while (!fn()) {
            if (performance.now() > until)
              throw Error(node.querySelector("h2").innerText + " timed out")
            await new Promise((resolve) => setTimeout(resolve, 16))
          }
        }
        await wait(() =>
          node
            .querySelector("iframe")
            ?.contentDocument?.getElementById("preview-theme")
        )
        const css = node
          .querySelector("iframe")
          .contentDocument.getElementById("preview-theme").textContent
        window.lastCopy = null
        node.querySelector('[aria-label="Copy component"]').click()
        await wait(() => window.lastCopy)
        results.push([
          node.querySelector("h2 a").pathname.split("/").pop(),
          css,
          window.lastCopy,
        ])
      }
      return results
    })
    for (const [id, css, copy] of copies) {
      const raw = await readFile(new URL(fw + "-" + id + ".txt", dir), "utf8")
      assert.ok(
        css.includes("#7c3aed") && copy.includes(css),
        id + " missing theme"
      )
      assert.equal(
        copy.replace(css, ""),
        raw,
        id + " unexpected source changes"
      )
    }
    console.log("PASS", fw, copies.length, "themed copies and preview styles")
  }
} finally {
  await browser.close()
}
