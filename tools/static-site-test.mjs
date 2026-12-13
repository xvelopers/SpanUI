import assert from "node:assert/strict"
import { chromium } from "playwright-core"

const base = process.env.PREVIEW_URL || "http://127.0.0.1:4000"
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
})
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(15000)
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text().slice(0, 200))
  })
  page.on("response", (response) => {
    if (!response.ok() && response.status() >= 400) errors.push(response.url())
  })
  const legacy = await fetch(base + "/docs/components/button?q=demo", {
    redirect: "manual",
  })
  assert.equal(legacy.status, 307)
  assert.equal(new URL(legacy.headers.get("location"), base).search, "?q=demo")
  await page.goto(base + "/standalone/vue?color=violet&q=toggle")
  await page.waitForFunction(
    () =>
      document
        .querySelector('[aria-label="Violet"]')
        ?.getAttribute("aria-pressed") === "true"
  )
  assert.equal(
    await page
      .getByRole("searchbox", { name: "Filter components" })
      .inputValue(),
    "toggle"
  )
  await page.getByRole("link", { name: "Toggle", exact: true }).click()
  await page
    .getByRole("heading", { level: 1, name: "Toggle", exact: true })
    .waitFor()
  await page.getByRole("tab", { name: "Manual", exact: true }).click()
  const manual = page.getByRole("tabpanel", { name: "Manual" })
  const figure = manual.locator("figure").first()
  await figure.scrollIntoViewIfNeeded()
  await figure
    .locator("pre[style*='--shiki-dark'] span[style]")
    .first()
    .waitFor()
  assert.ok(
    await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .some((r) => r.name.endsWith("/highlight/vue-toggle.json"))
    )
  )
  await page.getByRole("button", { name: "Toggle theme" }).click()
  const dark = await page
    .locator("html")
    .evaluate((el) => el.classList.contains("dark"))
  await page.reload()
  await page.getByRole("heading", { level: 1, name: "Toggle" }).waitFor()
  assert.equal(
    await page.locator("html").evaluate((el) => el.classList.contains("dark")),
    dark
  )
  for (const [framework, ext] of [
    ["react", "tsx"],
    ["vue", "vue"],
  ]) {
    await page.goto(
      base + "/docs/components/" + framework + "/dropdown-menu-content#usage"
    )
    const demo = page.locator("figure").filter({
      hasText: "dropdown-menu-content.demo." + ext,
    })
    await demo.scrollIntoViewIfNeeded()
    const pre = demo.locator("pre:has([data-line-numbers])")
    await pre.waitFor()
    const colors = []
    for (const theme of ["dark", "light"]) {
      const root = page.locator(
        theme === "dark" ? "html.dark" : "html:not(.dark)"
      )
      if (!(await root.count()))
        await page.getByRole("button", { name: "Toggle theme" }).click()
      await root.waitFor()
      const style = await pre.evaluate((el) => ({
        background: getComputedStyle(el).backgroundColor,
        panel: getComputedStyle(el.closest("figure")).backgroundColor,
        text: getComputedStyle(el).color,
        token: getComputedStyle(el.querySelector("[data-line] span")).color,
      }))
      assert.ok(
        style.background === "rgba(0, 0, 0, 0)" ||
          style.background === style.panel,
        framework +
          " " +
          theme +
          " code background " +
          style.background +
          " differs from panel " +
          style.panel
      )
      colors.push(style)
    }
    for (const key of ["panel", "text", "token"])
      assert.notEqual(
        colors[0][key],
        colors[1][key],
        framework + " theme must change " + key
      )
  }
  console.log(
    "PASS React and Vue demo code backgrounds and syntax colors in both themes"
  )
  assert.deepEqual(errors, [])
  console.log(
    "PASS direct filtered gallery, route navigation, static highlighting, theme persistence and redirect query"
  )
} finally {
  await browser.close()
}
