import { layoutIds } from "./layouts/index.mjs"
import assert from "node:assert/strict"
import { chromium } from "playwright-core"
import {
  mockClipboard,
  useStandaloneScripts,
  checkExports,
  checkPageHeader,
} from "./block-exports-test.mjs"
const base = process.env.PREVIEW_URL || "http://127.0.0.1:4000"
const b = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
})
const page = await b.newPage()
const errors = []
page.on("pageerror", (e) => errors.push(e.message))
page.setDefaultTimeout(4800)
await mockClipboard(page)
await useStandaloneScripts(page)
const $ = (s) => page.locator(s)
const desktop = { width: 1450, height: 840 },
  mobile = { width: 375, height: 800 }
const go = async (path) => {
  const r = await page.goto(base + path, { timeout: 35000 })
  assert.equal(r.status(), 200)
  assert.equal(page.url(), base + path)
}
const fit = async () => {
  await page.waitForTimeout(100)
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth
    ),
    page.url() + " overflow"
  )
  assert.deepEqual(errors, [])
}
// Wait for CSS transitions before measuring the rail and its grid track.
const sidebarWidth = async (width, insetLeft) => {
  await page.waitForFunction(
    ([width, left]) => {
      const nav = document.querySelector(".ui-sidebar")?.getBoundingClientRect()
      if (nav?.width !== width) return false
      const inset = document.querySelector("[data-shell-inset]")
      return (
        left == null || inset?.getBoundingClientRect().left - nav.left === left
      )
    },
    [width, insetLeft]
  )
}
const customizeWidths = (host) =>
  host.evaluate((el) => {
    el.style.setProperty("--sidebar-width", "300px")
    el.style.setProperty("--sidebar-width-icon", "56px")
    el.style.setProperty("--sidebar-width-mobile", "270px")
  })
const block = (id) => $("[data-block-id=" + id + "]")
const step = async (id, a) =>
  block(id)
    .locator("[data-act=" + a + "]")
    .click()
const option = async (id, action) => {
  await step(id, "options")
  await step(id, action)
}
const key = async (id, which) =>
  block(id).locator("[data-act=handle]").press(which)
const placement = async (id, where) => {
  await $("[data-zone=" + where + "] [data-block-id=" + id + "]").waitFor()
}
try {
  for (const framework of ["react", "vue"]) {
    const prefix = "/standalone/" + framework + "-block-layout-0"
    await page.setViewportSize(desktop)
    await go(prefix + "1.html")
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await $("[data-shell-inset] > .pl-sidebar-inset > header").waitFor()
    assert.equal((await $("[data-shell-nav]").boundingBox()).width, 280)
    await checkPageHeader($("[data-shell-inset] > .pl-sidebar-inset > header"))
    assert.equal(await $(".metrics .ui-card").count(), 4)
    // Exercise the shipped defaults without relying on the preview's Geist face
    // or the intrinsic dimensions of the example icons.
    const defaults = await page.evaluate(async () => {
      const shell = document.querySelector(".pl-shell")
      const menu = shell.querySelector(".pl-sidebar-menu-button")
      const icon = menu.querySelector("svg")
      const metric = shell.querySelector(".pl-metric-card strong")
      const badge = document.createElement("span")
      badge.className = "ui-badge"
      badge.textContent = "2"
      menu.append(badge)
      const original = menu.getAttribute("aria-current")
      menu.setAttribute("aria-current", "page")
      const result = {
        fallback: getComputedStyle(menu).fontFamily.includes("system-ui"),
        icon: getComputedStyle(icon).width,
        weight: getComputedStyle(menu).fontWeight,
        trailing: badge.getBoundingClientRect().right >
          menu.getBoundingClientRect().right - 16,
        spacing: getComputedStyle(metric).marginBottom,
        action: getComputedStyle(shell.querySelector("[data-new]")).justifyContent,
      }
      badge.remove()
      if (original === null) menu.removeAttribute("aria-current")
      else menu.setAttribute("aria-current", original)
      return result
    })
    assert.deepEqual(defaults, {
      fallback: true,
      icon: "16px",
      weight: "500",
      trailing: true,
      spacing: "12px",
      action: "center",
    })
    assert.equal(
      await $(".pl-sidebar-content").evaluate((el) => getComputedStyle(el).gap),
      "3px"
    )
    assert.equal(
      await $(".pl-grid").evaluate(
        (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length
      ),
      4
    )
    await $("[data-shell-toggle]").click()
    assert.equal(
      await $("[data-shell-toggle]").getAttribute("aria-expanded"),
      "false"
    )
    await page.waitForFunction(
      () => document.querySelector("[data-shell-nav]").offsetWidth === 48
    )
    assert.equal(await $("[data-new]").evaluate((el) => el.offsetWidth), 32)
    assert.equal(
      await $("[data-shell-inset]").evaluate((el) => el.offsetLeft),
      56
    )
    await page.reload()
    await $("[data-icons]").waitFor()
    const shellProvider = $(".pl-sidebar-provider")
    await customizeWidths(shellProvider)
    await sidebarWidth(56, 64)
    await $(".pl-sidebar-rail").click()
    await sidebarWidth(300, 308)
    await $(".pl-sidebar-menu-button[aria-label=Team]").click()
    assert.equal(await $("[data-heading]").textContent(), "Team")
    await page.setViewportSize(mobile)
    await $("[data-compact]").waitFor()
    assert.equal(
      await $(".pl-grid").evaluate(
        (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length
      ),
      1
    )
    const shellToggle = $(".pl-sidebar-trigger")
    await shellToggle.click()
    await sidebarWidth(270)
    await $(".pl-sidebar-close").click()
    await $("[data-shell-nav]").waitFor({ state: "hidden" })
    assert.ok(await shellToggle.evaluate((el) => el === document.activeElement))
    await shellToggle.press("Control+b")
    await $("[data-shell-nav]:popover-open [aria-label=Reports]").click()
    await $("[data-shell-nav]").waitFor({ state: "hidden" })
    assert.equal(await $("[data-heading]").textContent(), "Reports")
    await fit()
    await page.setViewportSize(desktop)
    await go(
      "/standalone/" + framework + "-layout-example-dashboard-layout.html"
    )
    await sidebarWidth(256, 264)
    await $("[data-shell-toggle]").click()
    await page.waitForFunction(
      () => document.querySelector("[data-shell-nav]").offsetWidth === 0
    )
    await $("[data-shell-toggle]").press("Control+b")
    await $("[data-shell-nav]").waitFor()
    // Apply the opt-in attributes to the same layout in both copy formats.
    const inset = $("[data-shell-inset]")
    const content = inset.locator("main")
    assert.equal(
      await content.evaluate((el) => getComputedStyle(el).padding),
      "24px"
    )
    await inset.evaluate((el) => {
      el.dataset.scroll = "content"
      const main = el.querySelector("main")
      main.dataset.flush = "true"
      main.firstElementChild.style.minHeight = "200vh"
    })
    for (const viewport of [desktop, mobile]) {
      await page.setViewportSize(viewport)
      await page.waitForFunction(
        () =>
          document.querySelector(".pl-shell").hasAttribute("data-compact") ===
          innerWidth <= 850
      )
      const header = inset.locator("header")
      await checkPageHeader(header)
      const top = (await header.boundingBox()).y
      assert.deepEqual(
        await content.evaluate((el) => {
          el.scrollTop = 100
          return [getComputedStyle(el).padding, el.scrollTop]
        }),
        ["0px", 100]
      )
      assert.equal((await header.boundingBox()).y, top)
      await fit()
    }
    console.log("PASS", framework, "shell")
    await page.setViewportSize(desktop)
    await go(prefix + "2.html")
    await $("[data-list-toggle]").click()
    const left = $("[data-resize=list]"),
      right = $("[data-resize=panel]")
    const width = async (sel) => Number(await sel.getAttribute("aria-valuenow"))
    const initial = await width(left)
    await left.press("ArrowRight")
    assert.equal(await width(left), initial + 32)
    const before = await width(right)
    await right.press("ArrowLeft")
    assert.equal(await width(right), before + 32)
    await page.reload()
    await left.waitFor()
    assert.equal(await width(left), initial + 32)
    await left.press("Home")
    assert.equal(await width(left), initial)
    const bounds = await right.boundingBox()
    await page.mouse.move(bounds.x + 5, bounds.y + 120)
    await page.mouse.down()
    await page.mouse.move(bounds.x - 55, bounds.y + 120, { steps: 5 })
    await page.mouse.up()
    assert.ok((await width(right)) > before + 32)
    await right.dblclick()
    await $("[data-open-detail=team]").first().click()
    await $("[data-detail=team] [data-open-detail=files]").click()
    await $("[data-detail=files] [data-back]").click()
    await $("[data-detail=team]").waitFor()
    await page.keyboard.press("Escape")
    await $("[data-detail=team]").waitFor({ state: "hidden" })
    await page.setViewportSize({ width: 1060, height: 800 })
    await fit()
    assert.ok((await $("[data-main]").boundingBox()).width >= 400)
    await page.setViewportSize(mobile)
    await $("[data-list][popover]").waitFor({ state: "attached" })
    await $("[data-list-toggle]").click()
    await $('[data-project="1"]').click()
    if (await $("[data-list-close]").isVisible())
      await $("[data-list-close]").click()
    assert.equal(await $("[data-project-title]").textContent(), "Brand refresh")
    await fit()
    console.log("PASS", framework, "panels")
    await page.setViewportSize(desktop)
    await go(prefix + "3.html")
    await sidebarWidth(240)
    assert.equal(
      await $('.pl-sidebar-menu-button[aria-current="page"]').evaluate(
        (el) => getComputedStyle(el).fontWeight
      ),
      "550"
    )
    const input = $("[name=project]"),
      note = $("[name=notes]")
    await placement("notes", "main")
    // Dimensions from uilib's BlockPage with the default desktop panels.
    const box = async (selector) => $(selector).boundingBox()
    assert.equal((await box("[data-section-nav]")).width, 48)
    assert.equal((await box("[data-panel]")).width, 512)
    assert.equal((await box("[data-block-id=overview] > header")).height, 32)
    assert.equal(
      await block("overview")
        .locator("[data-block-title]")
        .evaluate((el) => getComputedStyle(el).fontSize),
      "16px"
    )
    assert.equal((await box("[data-block-id=team] > header")).height, 56)
    assert.equal((await box("[data-links-card]")).height, 136)
    assert.equal((await box("[data-reveal=files]")).height, 44)
    assert.equal(
      (await box("[data-reveal=files] [data-block-count]")).height,
      22
    )
    assert.equal((await box("[data-reveal=files] > svg:last-child")).width, 16)
    await $("[data-reveal=files]").click()
    const backButton = await box("[data-act=back]")
    for (const selector of [
      "[data-title-icon]",
      "[data-block-title]",
      "[data-block-count]",
      "[data-act=options]",
    ]) {
      const item = await box("[data-link-body] header " + selector)
      assert.equal(
        item.y + item.height / 2,
        backButton.y + backButton.height / 2,
        framework + " detail header alignment " + selector
      )
    }
    await $("[data-act=back]").click()
    await $("[data-act=rail]").click()
    assert.equal((await box("[data-section-nav]")).width, 224)
    await $("[data-act=rail]").click()
    assert.equal(await input.inputValue(), "Website launch")
    await note.fill("Do not lose this")
    await note.evaluate((el) => (window.original = el))
    await key("notes", "ArrowRight")
    await placement("notes", "side")
    assert.ok(await note.evaluate((el) => window.original === el))
    assert.equal(await note.inputValue(), "Do not lose this")
    await step("notes", "full")
    await $("[data-unit]:popover-open").waitFor()
    await page.keyboard.press("Escape")
    await $("[data-unit]:popover-open").waitFor({ state: "hidden" })
    await option("notes", "pin")
    assert.ok(await block("notes").locator("[data-act=collapse]").isDisabled())
    await page.reload()
    await placement("notes", "side")
    assert.ok(await block("notes").locator("[data-act=collapse]").isDisabled())
    await option("notes", "pin")
    await step("notes", "collapse")
    assert.ok(!(await note.isVisible()))
    await step("notes", "collapse")
    await note.fill("Keep me")
    await option("notes", "links")
    await $("[data-link-list] [data-reveal=notes]").click()
    const back = await box("[data-act=back]")
    const detail = await box("[data-link-detail]")
    assert.deepEqual(
      [back.x - detail.x, back.y - detail.y, back.width, back.height],
      [9, 9, 32, 32]
    )
    assert.equal((await box("[data-link-body] header")).height, 49)
    assert.equal(await note.inputValue(), "Keep me")
    await $("[data-act=back]").click()
    await $("[data-reveal=discussion]").click()
    await $("[name=comment]").fill("A comment")
    await $("[data-act=back]").click()
    await $("[data-reveal=discussion]").click()
    assert.equal(await $("[name=comment]").inputValue(), "A comment")
    await $("[data-act=back]").click()
    await $("[data-reset-layout]").click()
    await placement("notes", "main")
    await key("notes", "ArrowUp")
    assert.equal(
      await $("[data-zone=main] > section")
        .first()
        .getAttribute("data-block-id"),
      "notes"
    )
    await block("notes").locator("[data-act=handle]").dragTo(block("tasks"))
    await placement("notes", "side")
    await $("[data-reset-layout]").click()
    await input.fill("")
    await $("[type=submit]").click()
    await $("[data-invalid][data-block-id=overview]").waitFor()
    await option("overview", "side")
    await placement("overview", "side")
    assert.equal(await input.inputValue(), "")
    await input.fill("Updated")
    await $("[type=submit]").click()
    await $("output").filter({ hasText: "Project validated" }).waitFor()
    await $("[data-reset-layout]").click()
    await placement("overview", "main")
    assert.equal(await input.inputValue(), "Updated")
    await page.setViewportSize({ width: 995, height: 800 })
    await page.waitForFunction(() =>
      document.querySelector(".pl-shell")?.hasAttribute("data-icons")
    )
    assert.ok((await $("[data-panel]").boundingBox()).y < 100)
    await page.setViewportSize(mobile)
    await fit()
    await $(".pl-sidebar-trigger").click()
    await $(
      ".ui-sidebar:popover-open .pl-sidebar-menu-button[aria-label=Project]"
    ).click()
    await $(".ui-sidebar").waitFor({ state: "hidden" })
    await option("notes", "side")
    await placement("notes", "side")
    await $("[data-reset-layout]").click()
    // Reset restores the initial collapsed state without hiding linked details.
    await $("[data-section=tasks]").evaluate((el) => {
      el.dataset.defaultCollapsed = "true"
    })
    await option("tasks", "reset")
    assert.equal(await block("tasks").locator("[data-body]").isVisible(), false)
    await step("tasks", "collapse")
    assert.equal(await block("tasks").locator("[data-body]").isVisible(), true)
    console.log(
      "PASS",
      framework,
      "movement, state, fullscreen, nested controls, forms"
    )
    const examplePrefix = "/standalone/" + framework + "-layout-example-"
    await page.setViewportSize(desktop)
    await go(examplePrefix + "split-layout.html")
    const pane = (side) => $("[data-pane=" + side + "]")
    await pane("main").waitFor()
    const layoutWidth = (await $(".pl-panels").boundingBox()).width
    await page.getByRole("button", { name: "In review only" }).click()
    assert.equal(await pane("main").locator("li").count(), 2)
    await left.press("ArrowRight")
    assert.equal(await width(left), 272)
    await left.press("Home")
    for (const [button, l, r] of [
      ["Summary", 240, 0],
      ["Filters", 0, 0],
      ["Summary", 0, 300],
      ["Filters", 240, 300],
    ]) {
      await page.getByRole("button", { name: button, exact: true }).click()
      assert.equal(
        (await pane("main").boundingBox()).width,
        layoutWidth - l - r
      )
      assert.equal(await left.isVisible(), !!l)
      assert.equal(await right.isVisible(), !!r)
      assert.equal(await pane("main").locator("li").count(), 2)
    }
    await page.setViewportSize(mobile)
    await $(".pl-panels[data-stacked]").waitFor()
    assert.equal(await $("[data-resize]:visible").count(), 0)
    assert.ok(
      (await pane("left").boundingBox()).y <
        (await pane("main").boundingBox()).y
    )
    assert.ok(
      (await pane("main").boundingBox()).y <
        (await pane("right").boundingBox()).y
    )
    await fit()
    await page.setViewportSize(desktop)
    await go(examplePrefix + "block.html")
    await placement("notes", "main")
    const grip = (id) => block(id).locator("[data-act=handle]")
    const linkGrip = (id) => $("[data-link-row=" + id + "] [data-act=handle]")
    const expectGrip = async (handle, opacity, offset) => {
      await handle.evaluate(async (el) => {
        await Promise.all(
          el.getAnimations().map((animation) => animation.finished)
        )
      })
      assert.deepEqual(
        await handle.evaluate((el) => {
          const item = el.closest("[data-unit],[data-link-row]")
          const row = el.parentElement.getBoundingClientRect()
          const box = el.getBoundingClientRect()
          return [
            Number(getComputedStyle(el).opacity),
            box.x - item.getBoundingClientRect().x,
            box.y + box.height / 2 - (row.y + row.height / 2),
          ]
        }),
        [opacity, offset, 0],
        framework + " grip visibility and alignment"
      )
    }
    await page.mouse.move(900, 600)
    await expectGrip(grip("notes"), 0, 6)
    await expectGrip(linkGrip("activity"), 0, 2)
    await $("textarea").hover()
    await expectGrip(grip("notes"), 1, 6)
    await expectGrip(grip("tasks"), 0, 6)
    await $("[data-reveal=activity]").hover()
    await expectGrip(linkGrip("activity"), 1, 2)
    await expectGrip(grip("notes"), 0, 6)
    const startDrag = async (handle, target, fraction) => {
      const area = await target.boundingBox()
      await handle.hover()
      await page.mouse.down()
      const x = area.x + area.width / 2,
        y = area.y + area.height * fraction
      await page.mouse.move(x, y, { steps: 10 })
      await page.mouse.move(x, y + 1)
      await $("[data-dragging]").waitFor()
    }
    const clean = async () =>
      assert.equal(
        await $("[data-moving],[data-dragging],[data-insert]").count(),
        0
      )
    await $("textarea").fill("Keep this note")
    await startDrag(grip("notes"), block("tasks"), 0.8)
    await $('[data-block-id=tasks][data-insert="after"]').waitFor()
    assert.equal(
      await block("tasks").evaluate((el) => getComputedStyle(el).outlineStyle),
      "none"
    )
    await page.mouse.up()
    assert.equal(
      await $("[data-zone=main] > section")
        .last()
        .getAttribute("data-block-id"),
      "notes"
    )
    await clean()
    await startDrag(linkGrip("activity"), block("tasks"), 0.2)
    await $('[data-block-id=tasks][data-insert="before"]').waitFor()
    await page.keyboard.press("Escape")
    await page.mouse.up()
    await clean()
    await linkGrip("activity").waitFor()
    await linkGrip("activity").dragTo(block("tasks"))
    await placement("activity", "main")
    await clean()
    await grip("activity").press("ArrowRight")
    await placement("activity", "side")
    await expectGrip(grip("activity"), 1, -14)
    await grip("activity").hover()
    await expectGrip(grip("activity"), 1, -14)
    await grip("activity").press("ArrowRight")
    await linkGrip("activity").waitFor()
    assert.ok(
      await linkGrip("activity").evaluate((el) => el === document.activeElement)
    )
    await linkGrip("activity").press("ArrowLeft")
    await placement("activity", "side")
    assert.equal(await $("textarea").inputValue(), "Keep this note")
    await fit()
    console.log(
      "PASS",
      framework,
      "block drag preview, reorder, cancellation, link grips and keyboard focus"
    )
    await go(examplePrefix + "grid.html")
    const columns = () =>
      $(".demo-rows > section > .pl-grid").evaluateAll((grids) =>
        grids.map(
          (grid) => getComputedStyle(grid).gridTemplateColumns.split(" ").length
        )
      )
    await $(".demo-rows").waitFor()
    assert.deepEqual(await columns(), [2, 3, 4, 3, 2, 4])
    await page.setViewportSize(mobile)
    await fit()
    assert.deepEqual(await columns(), [2, 3, 4, 3, 2, 1])
    await page.setViewportSize(desktop)
    await go("/standalone/" + framework + "-sidebar--collapse-to-icons.html")
    await sidebarWidth(256)
    await customizeWidths($(".ui-sidebar"))
    await sidebarWidth(300)
    await $("[data-sidebar-trigger]").click()
    await sidebarWidth(56)
    await $("[data-sidebar-trigger]").click()
    await page.setViewportSize(mobile)
    await sidebarWidth(270)
    await fit()
    await page.setViewportSize(desktop)
    await go(examplePrefix + "sidebar-provider.html")
    const provider = $(".pl-sidebar-provider")
    const providerNav = provider.locator(".ui-sidebar")
    const providerTrigger = provider.locator(".pl-sidebar-trigger")
    const providerClose = provider.locator(".pl-sidebar-close")
    await providerTrigger.waitFor()
    await sidebarWidth(256)
    await customizeWidths(provider)
    await sidebarWidth(300)
    assert.equal(await providerTrigger.getAttribute("aria-expanded"), "true")
    await provider.locator(".pl-sidebar-rail").click()
    await sidebarWidth(56)
    assert.equal(await providerNav.getAttribute("data-collapsed"), "true")
    assert.equal(
      await provider.locator(".pl-sidebar-group-label").isVisible(),
      false
    )
    await providerTrigger.press("Control+b")
    assert.equal(await providerNav.getAttribute("data-collapsed"), "false")
    await providerTrigger.click()
    await page.setViewportSize(mobile)
    await providerNav.waitFor({ state: "hidden" })
    await providerTrigger.click()
    await providerClose.waitFor()
    await sidebarWidth(270)
    await provider.evaluate((el) =>
      el.style.removeProperty("--sidebar-width-mobile")
    )
    await sidebarWidth(288)
    assert.ok(
      await providerClose.evaluate((el) => document.activeElement === el)
    )
    await page.keyboard.press("Escape")
    await providerNav.waitFor({ state: "hidden" })
    assert.ok(
      await providerTrigger.evaluate((el) => document.activeElement === el)
    )
    await providerTrigger.click()
    await providerNav.getByRole("button", { name: "Inbox" }).click()
    await providerNav.waitFor({ state: "hidden" })
    await page.setViewportSize(desktop)
    await page.waitForFunction(
      () =>
        document.querySelector(".pl-sidebar-provider .ui-sidebar")?.dataset
          .collapsed === "true"
    )
    await fit()
    console.log(
      "PASS",
      framework,
      "sidebar provider, rail, shortcut, mobile drawer and focus"
    )
    await page.setViewportSize(mobile)
    await go(examplePrefix + "sidebar-submenu.html")
    const summaries = $(".pl-sidebar-submenu > summary")
    await summaries.first().hover()
    assert.equal(await summaries.count(), 2)
    for (const summary of await summaries.all()) {
      const bounds = await summary.evaluate((row) => {
        const group = row.parentElement.getBoundingClientRect()
        const rect = row.getBoundingClientRect()
        const icon = row.lastElementChild.getBoundingClientRect()
        return [
          rect.left - group.left,
          group.right - rect.right,
          rect.right - icon.right,
        ]
      })
      assert.deepEqual(bounds, [0, 0, 8], framework + " submenu spacing")
    }
    await summaries.last().click()
    await page.getByRole("button", { name: "Weekly" }).waitFor()
    await summaries
      .last()
      .locator("span")
      .evaluate((label) => {
        label.textContent = "Monthly reports for all departments".repeat(4)
      })
    assert.ok(
      await summaries
        .last()
        .evaluate((row) => row.scrollWidth <= row.clientWidth),
      framework + " long submenu label"
    )
    await fit()
    await go(examplePrefix + "sidebar-header.html")
    const switcher = $(".pl-sidebar-header .ui-dropdown-menu-trigger")
    const workspaceMenu = page.getByRole("menu")
    const workspaces = workspaceMenu.getByRole("menuitem")
    await switcher.click()
    await workspaceMenu.waitFor()
    assert.equal(await workspaces.count(), 4)
    assert.equal(await workspaces.locator(".workspace-icon svg").count(), 4)
    assert.deepEqual(await workspaces.locator("small").allTextContents(), [
      "Enterprise",
      "Business",
      "Pro",
      "Free",
    ])
    const studio = workspaceMenu.getByRole("menuitem", {
      name: /Northwind Studio/,
    })
    const logo = await studio.locator(".workspace-icon svg").innerHTML()
    await studio.click()
    await workspaceMenu.waitFor({ state: "hidden" })
    assert.match(await switcher.innerText(), /Northwind Studio\s+Business/)
    assert.equal(
      await switcher.locator(".workspace-icon svg").innerHTML(),
      logo
    )
    await switcher.press("ArrowDown")
    await studio.locator(":scope > svg").waitFor()
    assert.equal(await studio.getAttribute("aria-current"), "true")
    await page.keyboard.press("End")
    await page.keyboard.press("Enter")
    await workspaceMenu.waitFor({ state: "hidden" })
    assert.match(await switcher.innerText(), /Personal\s+Free/)
    await fit()
    await go(examplePrefix + "chart-panel.html")
    await page.getByText("Last 7 days", { exact: true }).click()
    assert.equal(await $(".plot:visible circle").count(), 7)
    await go(examplePrefix + "metric-card.html")
    await $(".pl-metric-card").first().waitFor()
    assert.equal(await $(".pl-metric-card").count(), 2)
    assert.equal(await $(".ui-sidebar,.ui-data-table,.ui-chart").count(), 0)
    await fit()
    if (!process.argv.includes("--standalone")) {
      const seen = new Set()
      const sidebar = page.getByRole("navigation", { name: "Documentation" })
      const layouts = sidebar.getByRole("region", { name: "Layouts" })
      const prefix = "/docs/layouts/" + framework + "/"
      for (const id of layoutIds) {
        await page.setViewportSize(desktop)
        await go(prefix + id)
        const current = layouts.locator('a[aria-current="page"]')
        await current.waitFor()
        assert.equal(await current.getAttribute("href"), prefix + id)
        const article = $("article")
        if (id === "block-page") {
          assert.equal(await current.innerText(), "Block Page")
          assert.equal(await article.locator("h1").innerText(), "Block Page")
        }
        const install = article.locator(".component-install")
        const command = "npx spanui@latest add layout/" + id
        const copyCommand = async (value) => {
          await install
            .getByRole("button", { name: "Copy " + value, exact: true })
            .click()
          await page.waitForFunction((text) => window.lastCopy === text, value)
        }
        await copyCommand(command)
        await install.locator(".framework-override summary").click()
        await copyCommand(command + " -f " + framework)
        if (id === "grid") {
          const managers = install.getByRole("group", {
            name: "Package manager",
          })
          for (const [manager, runner] of [
            ["pnpm", "pnpm dlx"],
            ["yarn", "yarn dlx"],
            ["bun", "bunx"],
            ["npm", "npx"],
          ]) {
            await managers.getByText(manager, { exact: true }).click()
            await copyCommand(command.replace("npx", runner))
          }
          await page.setViewportSize(mobile)
          await fit()
          await page.setViewportSize(desktop)
        }
        await install.getByRole("tab", { name: "Manual" }).click()
        if (["metric-card", "chart-panel"].includes(id)) {
          const file = id + (framework === "vue" ? ".vue" : ".tsx")
          await article
            .getByText("spanui/layouts/" + file, { exact: true })
            .waitFor()
        }
        await checkExports(
          article.locator("[data-slot=layout-module]"),
          framework + "-" + id,
          "-modular"
        )
        const frame = article.locator("iframe").first()
        await frame.waitFor()
        const src = await frame.getAttribute("src")
        assert.equal(
          await article.getByText("Open preview ↗").getAttribute("href"),
          src
        )
        assert.ok(!seen.has(src), "Repeated layout preview " + id)
        seen.add(src)
        if (id === "split-layout") {
          assert.equal(src, examplePrefix + "split-layout.html")
          await article
            .getByRole("heading", { name: "Three resizable columns" })
            .waitFor()
          assert.ok(
            (await article.innerText()).includes(
              framework === "vue" ? "#left" : "left={"
            )
          )
          await page.goto(base + prefix + "side-panel-layout")
          assert.equal(page.url(), base + prefix + "split-layout")
        }
        if (id === "grid") {
          assert.equal(src, examplePrefix + "grid.html")
          await checkExports(
            article.locator("section#grid"),
            framework + "-layout-example-grid"
          )
        }
        await page.setViewportSize(mobile)
        if (id === "grid") {
          await article.getByText("Browse layouts", { exact: true }).click()
          const menu = article.getByRole("region", { name: "Layouts" })
          await menu.getByRole("link", { name: "Grid", exact: true }).waitFor()
          await menu.getByRole("button", { name: "Sidebars" }).press("Enter")
          await menu.getByRole("link", { name: "Sidebar Header" }).waitFor()
          await menu.getByRole("button", { name: "A–Z" }).click()
          await fit()
          await page.setViewportSize(desktop)
          assert.equal(
            await layouts.getByRole("link").count(),
            layoutIds.length
          )
          await page.reload()
          await layouts
            .getByRole("button", { name: "A–Z", pressed: true })
            .waitFor()
          const titles = await layouts.getByRole("link").allTextContents()
          assert.deepEqual(
            titles,
            [...titles].sort((a, b) => a.localeCompare(b, "en"))
          )
          const components = sidebar.getByRole("region", {
            name: "Components",
          })
          assert.equal(
            await components
              .getByRole("button", { name: "Grouped" })
              .getAttribute("aria-pressed"),
            "true"
          )
          await layouts.getByRole("button", { name: "Grouped" }).click()
          await layouts.getByRole("link", { name: "Sidebar Header" }).waitFor()
          await layouts.getByRole("button", { name: "Sidebars" }).click()
          const paths = await layouts
            .locator("a")
            .evaluateAll((links) => links.map((link) => link.pathname))
          assert.deepEqual(
            paths.sort(),
            layoutIds.map((slug) => prefix + slug).sort()
          )
          await page.setViewportSize(mobile)
        }
        await fit()
      }
      console.log("PASS", framework, "docs and copy")
    }
  }
} finally {
  await b.close()
}
