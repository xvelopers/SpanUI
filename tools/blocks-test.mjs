import { formFile } from "./form-files.mjs"
import { projectFile, projectSuffix } from "../components/layouts.ts"
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { strFromU8, unzipSync } from "fflate"
import { chromium } from "playwright-core"
import {
  checkExports,
  checkPageHeader,
  mockClipboard,
  useStandaloneScripts,
} from "./block-exports-test.mjs"

const base = process.env.PREVIEW_URL || "http://127.0.0.1:4000"
const folder = new URL("../public/standalone/", import.meta.url)
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
})
const page = await browser.newPage()
const errors = []
page.on("pageerror", (error) => errors.push(error.message))
page.setDefaultTimeout(4500)
await mockClipboard(page)
await useStandaloneScripts(page)
async function go(path) {
  const response = await page.goto(base + path, {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  })
  assert.equal(response.status(), 200, path)
  assert.equal(new URL(page.url()).pathname, path)
}
async function fit(label) {
  await page.evaluate(() => document.fonts.ready)
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth
    ),
    label + " overflow"
  )
  assert.deepEqual(errors, [], label)
}
try {
  for (const framework of ["react", "vue"]) {
    const ext = framework === "react" ? ".tsx" : ".vue"
    const path = framework === "react" ? "/blocks" : "/blocks/vue"
    const list = JSON.parse(
      await readFile(new URL(framework + "-blocks.json", folder), "utf8")
    )
    assert.equal(list.length, 38)
    const pages = JSON.parse(
      await readFile(new URL(framework + "-pages.json", folder), "utf8")
    )
    assert.equal(pages.length, 5)
    await page.emulateMedia({
      colorScheme: framework === "react" ? "light" : "dark",
    })
    for (const [category, count] of [
      ["", 6],
      ["/dashboards", 2],
      ["/sidebar", 16],
      ["/signup", 5],
      ["/login", 5],
      ["/tasks", 1],
      ["/authentication", 1],
      ["/playground", 1],
      ["/rtl", 1],
      ["/forms", 8],
      ["/layouts", 3],
      ["/all", 43],
    ]) {
      await page.setViewportSize({ width: 375, height: 780 })
      await go(path + category)
      assert.equal(await page.locator("main iframe").count(), count)
      await fit(path + category)
    }
    await page.waitForLoadState("load", { timeout: 30000 })
    const query = page.getByRole("searchbox", { name: "Search blocks" })
    await query.fill("FieldError")
    await page.getByRole("button", { name: "Grid", exact: true }).click()
    assert.equal(await page.locator("button:has(iframe)").count(), 19)
    await query.fill("login-01")
    await page.locator("button:has(iframe)").click()
    const first = page.locator("#login-01")
    await first.locator("summary").click()
    assert.equal(
      await first
        .getByRole("link", { name: "field-error" })
        .getAttribute("href"),
      "/docs/components/" + framework + "/field-error"
    )
    await first.getByRole("button", { name: "Full screen preview" }).click()
    await page.waitForFunction(
      () =>
        !!document.fullscreenElement || !!document.querySelector("dialog[open]")
    )
    if (await page.evaluate(() => !!document.fullscreenElement))
      await first.getByText("Exit full screen").click()
    else await first.getByText("Close preview").click()
    await query.fill("")
    for (const { name } of list) {
      await checkExports(page.locator("#" + name), framework + "-block-" + name)
    }
    for (const { name, code, parts } of pages) {
      const section = page.locator("#" + name)
      const prefix = "/standalone/" + framework + "-page-" + name
      await checkExports(section, framework + "-page-" + name)
      assert.equal(
        await section.locator("iframe").getAttribute("src"),
        prefix + ".html"
      )
      assert.equal(
        await section.locator('a[download][href$=".zip"]').getAttribute("href"),
        prefix + ".zip"
      )
      assert.equal(
        await section
          .getByText("View usage and imports", { exact: false })
          .getAttribute("href"),
        "/standalone/" + framework + "/examples/" + name
      )
      await section.getByRole("button", { name: "Code", exact: true }).click()
      assert.equal(await section.locator("pre code").textContent(), code)
      await section.getByText("Copy file", { exact: true }).click()
      assert.equal(await page.evaluate(() => window.lastCopy), code)
      await section
        .getByRole("button", { name: projectFile(parts[0] + ext), exact: true })
        .click()
      await section
        .locator("pre code")
        .filter({ hasText: /<style/ })
        .waitFor()
      await section
        .getByRole("button", { name: "page-" + name + ext, exact: true })
        .click()
      assert.equal(await section.locator("pre code").textContent(), code)
      await fit(name + " files")
    }
    await go("/standalone/" + framework + "/examples")
    assert.equal(
      await page.getByRole("heading", { name: "Page examples" }).count(),
      0
    )
    assert.equal(
      await page
        .getByRole("link", { name: "browse Blocks" })
        .getAttribute("href"),
      path
    )
    console.log(
      "PASS",
      framework,
      "five reused page previews, files and ZIP links"
    )
    await page.setViewportSize({ width: 1366, height: 840 })
    await go(path)
    await page.waitForLoadState("load", { timeout: 30000 })
    const dashboard = page.locator("#dashboard-01")
    const frame = dashboard.frameLocator("iframe")
    const toggle = frame
      .getByRole("button", { name: "Toggle sidebar" })
      .locator("svg")
    assert.equal(
      await toggle.evaluate((el) => el.getBoundingClientRect().width),
      16
    )
    assert.equal(await toggle.locator("rect").getAttribute("rx"), "2")
    await dashboard.getByRole("button", { name: "mobile preview" }).click()
    await page.waitForFunction(
      () => document.querySelector("#dashboard-01 iframe")?.clientWidth === 375
    )
    // Keep the centered dialog in view as well as the trigger at the top.
    await dashboard.locator("iframe").scrollIntoViewIfNeeded()
    await frame.getByRole("button", { name: "Toggle sidebar" }).click()
    await frame.getByRole("button", { name: "Quick Create" }).waitFor()
    const close = frame
      .getByRole("button", { name: "Close sidebar" })
      .locator("svg")
    assert.equal(
      await close.evaluate((el) => el.getBoundingClientRect().width),
      16
    )
    assert.equal(await close.locator("path").count(), 2)
    await frame.getByRole("button", { name: "Quick Create" }).click()
    await frame.getByLabel("Document name").waitFor()
    await frame.locator(".ui-sidebar").waitFor({ state: "hidden" })
    await frame.getByRole("button", { name: "Cancel" }).click()
    await frame.locator(".pl-sidebar-trigger:focus").waitFor()
    await dashboard.getByRole("button", { name: "Refresh preview" }).click()
    await dashboard.getByRole("button", { name: "Code", exact: true }).click()
    await dashboard.getByText("Copy file", { exact: true }).click()
    const key = framework + "-block-dashboard-01"
    assert.equal(
      await page.evaluate(() => window.lastCopy),
      await readFile(new URL(key + ".txt", folder), "utf8")
    )
    await dashboard
      .getByRole("button", { name: "spanui/icons.ts", exact: true })
      .click()
    await dashboard.getByText("Copy file", { exact: true }).click()
    assert.equal(
      await page.evaluate(() => window.lastCopy),
      await readFile(new URL(key + "-icons.txt", folder), "utf8")
    )
    await dashboard
      .getByRole("button", { name: "spanui/layouts/app-shell" + ext, exact: true })
      .click()
    await dashboard.getByText("Copy file", { exact: true }).click()
    assert.equal(
      await page.evaluate(() => window.lastCopy),
      await readFile(
        new URL(framework + "-app-shell-modular.txt", folder),
        "utf8"
      )
    )
    await dashboard
      .getByRole("button", { name: "spanui/components/sidebar" + ext, exact: true })
      .click()
    await dashboard.getByText("Copy file", { exact: true }).click()
    assert.equal(
      await page.evaluate(() => window.lastCopy),
      await readFile(new URL(framework + "-sidebar.txt", folder), "utf8")
    )
    await dashboard
      .getByRole("button", { name: "Preview", exact: true })
      .click()
    assert.equal(
      await dashboard.locator('a[download][href$=".zip"]').getAttribute("href"),
      "/standalone/" + key + ".zip"
    )
    console.log("PASS", framework, "categories, preview tools and copy")
    assert.equal(
      await dashboard.locator('a[download="icons.ts"]').getAttribute("href"),
      "/standalone/" + framework + "-block-dashboard-01-icons.txt"
    )
    for (const { name, parts, helpers = [] } of list) {
      const key = framework + "-block-" + name
      const archive = unzipSync(await readFile(new URL(key + ".zip", folder)))
      assert.deepEqual(
        Object.keys(archive).sort(),
        [
          "block-" + name + ext,
          ...parts.map((part) => projectFile(part + ext)),
          ...helpers.map(projectFile),
        ].sort()
      )
      for (const path of Object.keys(archive)) {
        const file = path.split("/").at(-1)
        const expected = await readFile(
          new URL(
            file === "icons.ts"
              ? key + "-icons.txt"
              : helpers.includes(file)
                ? formFile(framework, file)
                : framework +
                  "-" +
                  file.split(".")[0] +
                  (file === "block-" + name + ext ? ".txt" : projectSuffix(file.split(".")[0])),
            folder
          ),
          "utf8"
        )
        assert.equal(strFromU8(archive[path]), expected)
      }
      await page.setViewportSize({ width: 360, height: 800 })
      await go("/standalone/" + key + ".html")
      await page.locator("#app>*").first().waitFor()
      await fit(key)
      const checkHeader =
        name.startsWith("sidebar") ||
        name === "dashboard-01" ||
        name === "layout-01"
      const header = page.locator(".pl-page-header").first()
      if (checkHeader) await checkPageHeader(header)
      await page.setViewportSize({ width: 1260, height: 840 })
      if (checkHeader) await checkPageHeader(header)
      if (name.startsWith("sidebar")) {
        if (name === "sidebar-13") {
          await page.locator("dialog[open]").waitFor()
          await page.keyboard.press("Escape")
          await page.locator("[data-open]").click()
          await page.getByRole("button", { name: "Close settings" }).click()
        } else if (name === "sidebar-10") {
          await page.locator(":popover-open").waitFor()
          await page.locator("[data-nav]").first().click()
          await page.locator(":popover-open").waitFor({ state: "detached" })
        } else {
          const collapse = page.locator("[data-toggle]")
          await collapse.click()
          assert.equal(await collapse.getAttribute("aria-expanded"), "false")
          const icon = ["sidebar-07", "sidebar-09"].includes(name)
          const sidebar = page.locator(".ui-sidebar").first()
          assert.equal(
            await sidebar.getAttribute("data-collapsible"),
            icon ? "icon" : "offcanvas"
          )
          // offsetWidth rounds to zero before the collapse transition finishes.
          await page.waitForFunction(
            (width) =>
              document.querySelector(".ui-sidebar").getBoundingClientRect()
                .width === width,
            icon ? 48 : 0
          )
          assert.equal(await sidebar.isVisible(), icon, key)
          if (name === "sidebar-04")
            assert.equal(
              await page
                .locator(".pl-sidebar-inset")
                .evaluate((el) => el.getBoundingClientRect().x),
              8,
              key
            )
          if (name === "sidebar-09")
            assert.equal(await page.locator(".folders").isVisible(), false)
          if (name === "sidebar-07" || name === "sidebar-08") {
            await page.setViewportSize({ width: 375, height: 720 })
            await collapse.click()
            await sidebar
              .getByRole("button", { name: "Close sidebar" })
              .waitFor()
            assert.equal(await sidebar.getAttribute("data-collapsed"), "false")
            await page.keyboard.press("Escape")
            await sidebar.waitFor({ state: "hidden" })
            await page.setViewportSize({ width: 1260, height: 840 })
            await page.waitForFunction(
              () =>
                document.querySelector(".ui-sidebar").dataset.collapsed ===
                "true"
            )
          }
          await collapse.click()
          if (name === "sidebar-06")
            await page.locator("summary").first().click()
          await page.locator("[data-nav]:visible").first().click()
        }
      } else if (name === "dashboard-01" || name === "layout-01") {
        await page.getByText("Last 7 days", { exact: true }).click()
        assert.equal(await page.locator(".plot:visible circle").count(), 7)
        await page.getByRole("button", { name: "Quick Create" }).click()
        await page.getByLabel("Document name").fill("Roadmap")
        await page.getByRole("button", { name: "Create", exact: true }).click()
        await page.getByRole("searchbox").fill("Roadmap")
        await page.getByRole("cell", { name: "Roadmap" }).waitFor()
      } else if (name.startsWith("layout-")) {
        await page.locator(".studio").waitFor()
      } else if (name.startsWith("form-")) {
        await page.locator("form [type=submit]").click()
        await page.locator("form [aria-invalid=true]").first().waitFor()
      } else {
        await page.locator("[type=submit]").click()
        const email = page.locator("[name=email]")
        await page.locator("[name=email][aria-invalid=true]").waitFor()
        const errorId = await email.getAttribute("aria-describedby")
        assert.ok(
          await page.locator('[id="' + errorId + '"][role=alert]').textContent()
        )
        if (name.startsWith("signup"))
          await page.locator("[name=name]").fill("Alex")
        await page.locator("[name=email]").fill("alex@example.com")
        for (const field of await page
          .locator("input[type=password]:visible")
          .all())
          await field.fill("test-only")
        await page.locator("[type=submit]").click()
        await page.getByText(/Form validated/).waitFor()
        await page.locator("[data-switch]").click()
        assert.equal(
          await page.locator("[name=name]").isVisible(),
          name.startsWith("login")
        )
      }
      await fit(key)
    }
    console.log(
      "PASS",
      framework,
      list.length,
      "ZIP archives, desktop and mobile previews and interactions"
    )
  }
} finally {
  await browser.close()
}
