import assert from "node:assert/strict"

export async function checkOnboarding(page, base) {
  const button = (name) => page.getByRole("button", { name, exact: true })
  const visit = async (path) => {
    const response = await page.goto(base + path, { waitUntil: "networkidle" })
    assert.equal(response.status(), 200)
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      ),
      path
    )
  }
  await page.setViewportSize({ width: 320, height: 900 })
  await visit("/docs/mcp")
  await button("Copy starter prompt").click()
  await page.waitForFunction(() => window.lastCopy.includes("SpanUI MCP"))
  await visit("/docs/css")
  const cdn =
    "https://cdn.jsdelivr.net/gh/xvelopers/SpanUI@main/components/spanui.min.css"
  assert.equal(
    await page.getByRole("link", { name: "jsDelivr" }).getAttribute("href"),
    cdn
  )
  await page.getByRole("button", { name: "Copy snippet" }).first().click()
  await page.waitForFunction(
    (url) => window.lastCopy === `<link rel="stylesheet"\n  href="${url}">`,
    cdn
  )
  const outside = await page.evaluate(async () => {
    const probe = document.createElement("button")
    document.body.append(probe)
    const before = getComputedStyle(probe).borderRadius
    const sheet = document.createElement("link")
    sheet.rel = "stylesheet"
    sheet.href = "/spanui.min.css"
    await new Promise((resolve, reject) => {
      sheet.onload = resolve
      sheet.onerror = reject
      document.head.append(sheet)
    })
    return getComputedStyle(probe).borderRadius === before
  })
  assert.ok(outside, "CSS must leave buttons outside .span-ui unchanged")
  const form = page.frameLocator('iframe[title="CSS-only invitation form"]')
  assert.equal(
    await form
      .getByRole("button")
      .evaluate((el) => getComputedStyle(el).borderRadius),
    "10px"
  )
  await visit("/compare/modest-ui")
  await page.locator("article iframe").scrollIntoViewIfNeeded()
  await page
    .frameLocator("article iframe")
    .getByRole("button", { name: /^Project/ })
    .click()
  await page
    .frameLocator("article iframe")
    .locator('th[aria-sort="ascending"]')
    .waitFor()
  await page.setViewportSize({ width: 1280, height: 720 })
  console.log("PASS MCP prompt, CSS, and Modest UI comparison")
}
