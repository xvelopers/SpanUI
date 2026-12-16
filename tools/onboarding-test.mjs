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
  const outsideRadius = () =>
    page.evaluate(() => {
      const probe = document.createElement("button")
      document.body.append(probe)
      const radius = getComputedStyle(probe).borderRadius
      probe.remove()
      return radius
    })
  const originalRadius = await outsideRadius()
  await page.emulateMedia({ colorScheme: "light" })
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
  assert.equal(
    await outsideRadius(),
    originalRadius,
    "CSS must leave buttons outside .span-ui unchanged"
  )
  const form = page.getByRole("region", { name: "CSS-only invitation form" })
  assert.equal(
    await form
      .getByRole("button")
      .evaluate((el) => getComputedStyle(el).borderRadius),
    "10px"
  )
  const email = form.getByLabel("Email")
  const role = form.getByLabel("Role")
  const selectStyle = (el) => {
    const style = getComputedStyle(el)
    return [
      style.height,
      style.minWidth,
      style.appearance,
      style.padding,
      style.borderRadius,
      style.backgroundImage,
    ]
  }
  const previewStyle = await role.evaluate(selectStyle)
  assert.ok(
    (await role.boundingBox()).width < (await email.boundingBox()).width
  )
  await email.fill("demo@example.com")
  await role.selectOption("Viewer")
  const colors = () =>
    form.locator(".span-ui article").evaluate(async (card) => {
      const transitions = card.getAnimations({ subtree: true })
      await Promise.all(transitions.map((animation) => animation.finished))
      return {
        card: getComputedStyle(card).backgroundColor,
        email: getComputedStyle(card.querySelector("input")).color,
        role: getComputedStyle(card.querySelector("select")).color,
        button: getComputedStyle(card.querySelector("button")).backgroundColor,
      }
    })
  const before = await colors()
  await button("Toggle theme").click()
  const after = await colors()
  for (const key of Object.keys(before))
    assert.notEqual(after[key], before[key], "CSS preview must update " + key)
  assert.equal(
    await role.evaluate((el) => getComputedStyle(el).colorScheme),
    await page
      .locator("html")
      .evaluate((el) => getComputedStyle(el).colorScheme)
  )
  await button("Toggle theme").click()
  assert.deepEqual(await colors(), before)
  assert.equal(await email.inputValue(), "demo@example.com")
  assert.equal(await role.inputValue(), "Viewer")
  await form.getByRole("button", { name: "Invite teammate" }).click()
  assert.equal(page.url(), base + "/docs/css")
  await page.emulateMedia({ colorScheme: null })
  for (const framework of ["svelte", "react", "vue"]) {
    await page.goto(base + "/standalone/" + framework + "-native-select.html")
    assert.deepEqual(
      previewStyle,
      await page.locator(".ui-native-select").first().evaluate(selectStyle),
      "CSS-only select should match " + framework + " Native Select"
    )
  }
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
