import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { posix } from "node:path"
import { projectFile, projectSuffix } from "../components/layouts.ts"
import { unzipSync } from "fflate"
import { chromium } from "playwright-core"
import { checkPageHeader } from "./block-exports-test.mjs"
import { frameworkIds } from "../components/frameworks.ts"
import { checkFoldPDF } from "./fold-pdf-test.mjs"
import { initial, themeBundle } from "../src/lib/create-theme.ts"

const base = new URL("../public/standalone/", import.meta.url)
const dev = process.argv.includes("--dev")
const browser = await chromium.launch({ channel: "chrome" })
try {
  for (const fw of dev ? ["vue"] : frameworkIds) {
    console.log("Checking", fw)
    await checkTemplate(fw)
  }
} finally {
  await browser.close()
}

async function checkTemplate(fw) {
  const prefix = fw === "vue" ? "" : fw + "-"
  const preview = dev
    ? new URL(process.env.PREVIEW_URL || "http://127.0.0.1:4175/")
    : new URL(prefix + "bloom-studio.html", base)
  if (!dev && prefix) {
    for (const slug of ["bloom-studio", "fold-pdf"]) {
      const files = unzipSync(
        await readFile(new URL(prefix + slug + ".zip", base))
      )
      assert.deepEqual(
        Buffer.from(files["preview.html"]),
        await readFile(new URL(prefix + slug + ".html", base))
      )
      const entry = {
        react: "App.tsx",
        angular: "App.ts",
        svelte: "App.svelte",
        html: "main.js",
      }[fw]
      for (const file of [
        entry,
        "index.html",
        "widgets.css",
        "widgets-src/index.ts",
        "widgets-src/tsconfig.json",
        "widgets-src/package.json",
        fw === "html" ? "widgets.global.js" : "widgets.js",
      ])
        assert.ok(files[file], prefix + slug + " needs " + file)
      if (fw !== "html") {
        const pkg = JSON.parse(Buffer.from(files["package.json"]).toString())
        assert.ok(pkg.dependencies[fw === "angular" ? "@angular/core" : fw])
      }
    }
  }
  if (!dev && !prefix) {
    const files = unzipSync(await readFile(new URL("bloom-studio.zip", base)))
    assert.deepEqual(
      Buffer.from(files["preview.html"]),
      await readFile(preview)
    )
    for (const file of [
      "App.vue",
      "Dashboard.vue",
      "DashboardFeed.vue",
      "DashboardMetrics.vue",
      "StudioBadge.vue",
      "StudioCard.vue",
      "StudioDialog.vue",
      "StudioSidebar.vue",
      "ProjectCards.vue",
      "SearchPage.vue",
      "StudioGuide.vue",
      "StudioCalendar.vue",
      "WorkspacePage.vue",
      "WorkspaceResults.vue",
      "workspace.ts",
      "spanui/components/calendar.vue",
      "Detail.vue",
      "Teams.vue",
      "Projects.vue",
      "package.json",
      "spanui/layouts/app-shell.vue",
      "spanui/components/card.vue",
      "spanui/layouts/metric-card.vue",
      "spanui/components/table.vue",
      "spanui/layouts/block-page.vue",
      "spanui/layouts/block.vue",
      "spanui/layouts/split-layout.vue",
    ])
      assert.ok(files[file], file)
    assert.ok(!files["spanui/components/metric-card.vue"])
    assert.equal(
      Buffer.from(files["spanui/theme.css"]).toString(),
      themeBundle(initial).css
    )
    assert.ok(
      files["spanui/fonts/geist.woff2"] && files["spanui/fonts/LICENSE.txt"]
    )
    for (const [file, bytes] of Object.entries(files)) {
      if (file.startsWith("spanui/") || !/\.(css|vue)$/.test(file)) continue
      const source = Buffer.from(bytes).toString()
      const styles = file.endsWith(".css")
        ? source
        : source.split("<style").slice(1).join("")
      assert.doesNotMatch(styles, /\.(?:ui|pl)-[\w-]+|:root\s*\{|#app\s+/, file)
    }
    for (const name of [
      "app-shell",
      "dashboard-layout",
      "block",
      "block-page",
      "split-layout",
      "page-header",
      "page-content",
      "sidebar",
      "sidebar-provider",
      "sidebar-trigger",
      "sidebar-rail",
      "sidebar-close",
      "sidebar-group-label",
      "sidebar-menu",
      "sidebar-menu-button",
      "sidebar-inset",
      "sidebar-footer",
      "card",
      "metric-card",
      "grid",
      "stack",
      "inline",
      "item",
      "table",
      "card-header",
      "card-action",
      "badge",
      "dialog",
    ]) {
      assert.deepEqual(
        Buffer.from(files[projectFile(name + ".vue")]),
        await readFile(new URL("vue-" + name + projectSuffix(name), base)),
        name + " should match the SpanUI export"
      )
    }
    for (const [file, code] of Object.entries(files)) {
      if (!file.endsWith(".vue")) continue
      for (const [, path] of Buffer.from(code)
        .toString()
        .matchAll(/from "(\.\.?\/.+?)"/g)) {
        const target = posix.join(posix.dirname(file), path)
        assert.ok(
          files[target] || files[target + ".ts"],
          file + " needs " + target
        )
      }
    }
  }
  if (!dev) await checkFoldPDF(browser, base, prefix)
  const page = await browser.newPage({
    viewport: { width: 1488, height: 718 },
    offline: !dev,
  })
  const errors = []
  page.setDefaultTimeout(3500)
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("request", (r) => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== preview.origin)
      errors.push(r.url())
  })
  const button = (name) => page.getByRole("button", { name, exact: true })
  const count = () => page.locator("tbody tr").count()
  await page.goto(preview.href)
  await page.locator(".metrics").waitFor()
  await page.locator(".feed .entry").first().waitFor()
  assert.equal(await page.locator(".feed").count(), 2)
  const metricColumns = () =>
    page
      .locator(".metrics")
      .evaluate(
        (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length
      )
  assert.equal(await metricColumns(), 5)
  assert.equal(
    await page.locator(".pl-metric-card button[data-metric]").count(),
    5
  )
  assert.equal(await page.locator(".feed button.ui-item").count(), 12)
  assert.equal(await page.locator(".feed .ui-card-action").count(), 2)
  assert.ok(await page.locator('.feed .ui-badge[data-variant="info"]').count())
  await page.evaluate(() => document.fonts.ready)
  assert.ok(
    await page.evaluate(() =>
      [...document.fonts].some(
        (f) => f.family === "Geist" && f.status === "loaded"
      )
    )
  )
  const rail = page.locator("[data-shell-nav]")
  const inset = page.locator("[data-shell-inset]")
  const checkHeader = () =>
    checkPageHeader(inset.locator("> .pl-sidebar-inset > header"))
  await checkHeader()
  const content = page.locator("main")
  assert.equal((await rail.boundingBox()).width, 256)
  const checkLogo = async (size) => {
    const box = await rail.locator(".logo").boundingBox()
    assert.deepEqual([box.width, box.height], [size, size])
  }
  await checkLogo(40)
  assert.equal(await page.locator(".pl-sidebar-provider").count(), 1)
  assert.equal(await rail.locator(".pl-sidebar-menu-button").count(), 11)
  assert.equal(await rail.locator(".pl-sidebar-group-label").count(), 2)
  assert.equal(
    await content.evaluate((el) => getComputedStyle(el).overflowY),
    "auto"
  )
  assert.equal(
    await rail
      .locator('[aria-current="page"]')
      .evaluate((el) => getComputedStyle(el).backgroundColor),
    "rgb(245, 245, 245)"
  )
  assert.deepEqual(
    await inset.evaluate((el) => {
      const style = getComputedStyle(el)
      return [style.margin, style.borderRadius, style.borderTopWidth]
    }),
    ["8px", "16px", "1px"]
  )
  assert.equal(
    await content.evaluate((el) => getComputedStyle(el).padding),
    "24px"
  )
  assert.equal(
    await rail
      .locator(".logo path")
      .first()
      .evaluate((el) => getComputedStyle(el).fill),
    await rail
      .locator(".create")
      .evaluate((el) => getComputedStyle(el).backgroundColor),
    "Flower petals should match the Create button"
  )
  await rail.locator(".pl-sidebar-rail").click()
  await page.waitForFunction(
    () => document.querySelector("[data-shell-nav]").clientWidth === 48
  )
  await checkLogo(32)
  assert.ok(await rail.locator(".ui-avatar").isVisible())
  assert.equal(await rail.locator("[data-nav] svg:visible").count(), 11)
  assert.equal(
    await rail
      .locator(".create")
      .evaluate((el) => getComputedStyle(el).paddingLeft),
    "0px"
  )
  assert.equal(await rail.locator("[data-nav] span:visible").count(), 0)
  await button("Create").click()
  await page.getByRole("menuitem", { name: "New project" }).waitFor()
  await page.keyboard.press("Escape")
  await button("Projects").click()
  await page.locator(".toolbar").waitFor()
  await checkHeader()
  assert.equal(await rail.getAttribute("data-collapsed"), "true")
  await button("Toggle sidebar").click()
  await page.waitForFunction(
    () => document.querySelector("[data-shell-nav]").clientWidth === 256
  )
  await button("View").click()
  await page.getByRole("menuitem", { name: "Client" }).click()
  assert.equal(await page.getByRole("columnheader").count(), 5)
  await button("Reset view").click()
  await page.locator("footer .ui-select").click()
  await page.getByRole("option", { name: "5", exact: true }).click()
  assert.equal(await count(), 5)
  await button("Last page").click()
  assert.equal(await count(), 2)
  await button("Reset view").click()
  await button("Modified").click()
  assert.match(
    await page.locator("tbody tr").first().innerText(),
    /Northbound city guide/
  )
  await button("Reset view").click()
  await page.locator(".toolbar button.dashed").first().click()
  await page.getByRole("menuitem", { name: "Production" }).click()
  assert.equal(await count(), 4)
  await button("Reset view").click()
  await page.getByRole("searchbox").fill("Canopy")
  assert.equal(await count(), 1)
  await page.getByRole("searchbox").fill("")
  await page.getByRole("link", { name: "Fjord Coffee rebrand" }).click()
  const divider = page.getByRole("separator")
  await divider.waitFor()
  const projectPane = page.locator(".pl-panels > [data-main]")
  const originalWidth = (await projectPane.boundingBox()).width
  await button("Toggle project list").click()
  await page.getByLabel("Filter projects").fill("Canopy")
  assert.equal(await divider.count(), 2)
  assert.ok((await projectPane.boundingBox()).width < originalWidth)
  await page.locator(".project-list button").click()
  await page.locator("#trail b").getByText("Canopy booking site").waitFor()
  await page.getByLabel("Filter projects").fill("Fjord")
  await page.locator(".project-list button").click()
  await page.locator("#trail b").getByText("Fjord Coffee rebrand").waitFor()
  await button("Toggle project list").click()
  await page.locator("[data-resize=list]").waitFor({ state: "hidden" })
  assert.equal((await projectPane.boundingBox()).width, originalWidth)
  await checkHeader()
  assert.equal(
    await content.evaluate((el) => getComputedStyle(el).padding),
    "0px"
  )
  const block = (id) => page.locator(`[data-block-id="${id}"]`)
  const action = (id, name) => block(id).locator(`[data-act="${name}"]`)
  const option = async (id, name) => {
    await action(id, "options").click()
    await action(id, name).click()
  }
  assert.equal(await page.locator("[data-block-id]").count(), 8)
  assert.equal(
    (await action("details", "options").boundingBox()).x,
    (await action("deliverables", "options").boundingBox()).x
  )
  await action("details", "options").click()
  await button("Mark as draft").click()
  await button("Discard changes").click()
  assert.equal(
    await action("tasks", "collapse").getAttribute("aria-expanded"),
    "false"
  )
  await button("Add task").click()
  await page.locator("dialog input").fill("Review the launch brief")
  await page.locator("dialog button[type=submit]").click()
  await block("tasks").getByText("Review the launch brief").waitFor()
  await action("tasks", "full").click()
  await page.locator("[data-unit]:popover-open").waitFor()
  await page.keyboard.press("Escape")
  await action("tasks", "collapse").click()
  const panelWidth = Number(await divider.getAttribute("aria-valuenow"))
  await divider.press("ArrowRight")
  assert.equal(
    Number(await divider.getAttribute("aria-valuenow")),
    panelWidth - 32
  )
  await page.getByLabel("Description").fill("Updated description")
  await option("details", "side")
  await page.locator("[data-zone=side] #description").waitFor()
  await action("details", "handle").press("ArrowLeft")
  await page.locator("[data-zone=main] #description").waitFor()
  await option("details", "reset")
  await page.locator("[data-link-row=feedback] button").click()
  await page.getByLabel("Client comment").fill("Ready to approve")
  await button("Add feedback").click()
  await block("feedback").getByText("Ready to approve").waitFor()
  await page.locator("[data-act=back]").click()
  await button("Save changes").click()
  assert.ok(await button("Save changes").isDisabled())
  await page.getByRole("link", { name: "Projects" }).click()
  await page.getByRole("link", { name: "Fjord Coffee rebrand" }).click()
  assert.equal(
    await page.getByLabel("Description").inputValue(),
    "Updated description"
  )
  await page.getByRole("link", { name: "Projects" }).click()
  await button("New project").click()
  await page.getByLabel("Project title").fill("Orchard")
  await page.locator("dialog button[type=submit]").click()
  await page.locator("#trail b").getByText("Orchard").waitFor()
  await page.locator("#stage").click()
  await page.getByRole("option", { name: "Production" }).click()
  await button("Save changes").click()
  await page.locator(".summary").getByText("Production").waitFor()
  await button("Teams").click()
  await button("New team").waitFor()
  await checkHeader()
  await button("New team").click()
  await page.getByLabel("Team name").fill("Support")
  await page.locator("dialog button[type=submit]").click()
  await button("Add members").click()
  await page.locator("dialog #team-name").fill("Harper")
  await button("Save").click()
  await page.locator("tbody").getByText("Harper").waitFor()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.locator("[data-compact]").waitFor()
  assert.equal(await inset.evaluate((el) => getComputedStyle(el).margin), "0px")
  const trigger = page.locator(".pl-sidebar-trigger")
  await trigger.click()
  assert.equal((await rail.boundingBox()).width, 288)
  await checkLogo(40)
  await rail.locator(".pl-sidebar-close").click()
  await rail.waitFor({ state: "hidden" })
  assert.ok(await trigger.evaluate((el) => el === document.activeElement))
  await trigger.press("Control+b")
  await button("Create").click()
  await page.getByRole("menuitem", { name: "New project" }).waitFor()
  await page.keyboard.press("Escape")
  await page
    .getByRole("menuitem", { name: "New project" })
    .waitFor({ state: "hidden" })
  await button("Create").click()
  await page.getByRole("menuitem", { name: "New project" }).click()
  await page.getByLabel("Project title").waitFor()
  await rail.waitFor({ state: "hidden" })
  await page.keyboard.press("Escape")
  await page.locator("dialog").waitFor({ state: "hidden" })
  await trigger.click()
  await button("Dashboard").click()
  await rail.waitFor({ state: "hidden" })
  await page.locator(".metrics").waitFor()
  await checkHeader()
  assert.equal(
    await content.evaluate((el) => getComputedStyle(el).padding),
    "16px"
  )
  assert.equal(
    await page
      .locator(".feed")
      .first()
      .evaluate((el) => getComputedStyle(el).gap),
    "16px",
    "The feed should use the default card spacing"
  )
  assert.equal(await metricColumns(), 2)
  const metrics = page.locator(".metrics")
  assert.equal(
    (await metrics.locator(".pl-metric-card").last().boundingBox()).width,
    (await metrics.boundingBox()).width
  )
  assert.equal(await page.locator(".feed [data-item-meta]:visible").count(), 0)
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    390
  )
  await trigger.click()
  await button("Studio guide").click()
  await rail.waitFor({ state: "hidden" })
  await button("Prepare a handoff").waitFor()
  assert.ok(
    await page
      .locator('nav[aria-label="Studio guide"] button')
      .evaluateAll(
        (rows) =>
          rows.length > 0 &&
          rows.every((el) => el.scrollWidth <= el.clientWidth + 1)
      )
  )
  await trigger.click()
  await button("Projects").click()
  await rail.waitFor({ state: "hidden" })
  await page.waitForFunction(
    () => document.querySelectorAll("thead th").length === 2
  )
  await button("View").click()
  await page.getByRole("menuitem", { name: "Client" }).click()
  assert.equal(await page.getByRole("columnheader").count(), 3)
  await page.keyboard.press("Control+k")
  await page.locator("dialog input").fill("Canopy")
  await page.locator(".results button").click()
  await page.locator("#trail b").getByText("Canopy booking site").waitFor()
  await checkHeader()
  await page.reload()
  await page.locator("#trail b").getByText("Canopy booking site").waitFor()
  await option("tasks", "main")
  await page.locator("[data-zone=main] [data-block-id=tasks]").waitFor()
  await button("Toggle sidebar").click()
  await rail.getByRole("button", { name: "Search", exact: true }).click()
  await button("Filters").click()
  await page.locator("#query").fill("Fjord")
  await page.locator("#kind").click()
  await page.getByRole("option", { name: "Project", exact: true }).click()
  await page.locator("form[role=search] button[type=submit]").click()
  await page.waitForURL(/kind=Project/)
  await button("Open Fjord Coffee rebrand").waitFor()
  assert.equal(await count(), 1)
  await page.setViewportSize({ width: 1341, height: 901 })
  await page.locator(".pl-panels:not([data-stacked])").waitFor()
  const filters = await page.getByRole("search").boundingBox()
  assert.equal(
    await page.locator(".pl-panels > [data-pane]:visible").count(),
    2
  )
  assert.equal(await page.getByRole("separator").count(), 0)
  const results = await page.getByRole("table").boundingBox()
  assert.ok(filters.x + filters.width < results.x)
  await button("Open Fjord Coffee rebrand").click()
  await page.locator("#description").waitFor()
  await page.goBack()
  assert.equal(await page.locator("#query").inputValue(), "Fjord")
  const navigate = (name) =>
    rail.getByRole("button", { name, exact: true }).click()
  await navigate("Clients")
  await button("Open Fjord Coffee Co.").click()
  await button("Open Fjord Coffee rebrand").waitFor()
  assert.equal(await count(), 1)
  await navigate("My tasks")
  await button("New task").click()
  await page.locator("#task").fill("Confirm paper stock")
  await button("Add task").click()
  await button("Open Confirm paper stock").click()
  await block("tasks").getByText("Confirm paper stock").waitFor()
  await navigate("My tasks")
  await button("Complete Confirm paper stock").click()
  assert.equal(await button("Open Confirm paper stock").count(), 0)
  await navigate("Reviews")
  await button("Open Fjord Coffee rebrand").click()
  await block("feedback").waitFor()
  await navigate("Reviews")
  await button("Approve Fjord Coffee rebrand").click()
  await button("Approve").click()
  await page.locator("dialog").waitFor({ state: "hidden" })
  assert.equal(await count(), 3)
  await navigate("Directory")
  await button("Open Ada Patel").click()
  await page.locator(".intro h1").getByText("Copywriting").waitFor()
  await navigate("Studio guide")
  await button("Prepare a handoff").click()
  await button("Browse assets").click()
  await button("Open Booking prototype").click()
  await block("deliverables").waitFor()
  await navigate("Calendar")
  await button("New event").click()
  await page.locator("#event").fill("Print review")
  await button("Save event").click()
  await button("Edit Print review").click()
  await button("Remove event").click()
  assert.equal(await button("Edit Print review").count(), 0)
  assert.deepEqual(errors, [])
  console.log(
    "PASS Bloom Studio",
    dev ? "dev preview" : "offline ZIP",
    "all sidebar pages, split search, project blocks, editing, resizing and mobile navigation"
  )
  await page.close()
}
