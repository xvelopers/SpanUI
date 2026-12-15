import assert from "node:assert/strict"
import cli from "../packages/cli/package.json" with { type: "json" }
import { frameworkIds, frameworks } from "../components/frameworks.ts"

export async function checkHomepage(page, base) {
  const button = (name) => page.getByRole("button", { name, exact: true })
  const home = await page.goto(base + "/")
  assert.equal(home.status(), 200)
  await page
    .getByRole("heading", {
      level: 1,
      name: /No Tailwind\. No extra dependencies\./,
    })
    .waitFor()
  await page.evaluate(() => document.fonts.ready)
  const version = page.getByRole("link", {
    name: `SpanUI v${cli.version} release notes`,
  })
  assert.equal(
    await version.getAttribute("href"),
    `https://github.com/xvelopers/SpanUI/releases/tag/cli-v${cli.version}`
  )
  assert.equal(await version.innerText(), "v" + cli.version)
  const hero = page.getByRole("heading", { level: 1 })
  await hero.getByText("UI components for", { exact: true }).waitFor()
  assert.match(
    await page.locator(".hero-description").innerText(),
    /100\+ components/
  )
  assert.equal(await page.locator('.hero a[href="/compare/shadcn"]').count(), 0)
  for (const id of frameworkIds) {
    const link = hero.getByRole("link", {
      name: frameworks[id].label,
      exact: true,
    })
    assert.equal(await link.getAttribute("href"), "/standalone/" + id)
    const logo = link.locator('[data-framework="' + id + '"]')
    await logo.waitFor()
    assert.notEqual(
      await logo.evaluate((el) => getComputedStyle(el).backgroundImage),
      "none"
    )
  }
  await page.emulateMedia({ reducedMotion: "reduce" })
  const logos = hero.getByRole("link")
  assert.equal(
    await logos.evaluateAll((links) =>
      links.every((el) => getComputedStyle(el).animationName === "none")
    ),
    true
  )
  await page.emulateMedia({ reducedMotion: "no-preference" })
  assert.equal(
    await logos.evaluateAll((links) =>
      links.every((el) => getComputedStyle(el).animationName === "hero-wave")
    ),
    true
  )
  const brand = page.getByRole("link", { name: "SpanUI home", exact: true })
  await brand.locator("svg").waitFor()
  await page.waitForFunction(() => {
    const mark = document.querySelector(".brand-link use")
    return mark && mark.getBBox().width > 0
  })
  const favicon = await page
    .locator('link[rel="icon"]')
    .first()
    .getAttribute("href")
  assert.equal(
    await brand.locator("use").getAttribute("href"),
    favicon + "#aperture"
  )
  for (const [width, columns] of [
    [320, 2],
    [390, 2],
    [768, 2],
    [1024, 3],
    [1280, 3],
    [1400, 4],
    [1440, 4],
    [1920, 5],
    [2560, 5],
  ]) {
    await page.setViewportSize({ width, height: 900 })
    await page
      .locator(
        width < 768 ? ".showcase-grid[inert]" : ".showcase-grid:not([inert])"
      )
      .waitFor()
    await version.click({ trial: true })
    const { gap, sameSize } = await hero.evaluate((title) => {
      const pill = document.querySelector(".hero-install")
      const subtitle = title.querySelector(".hero-subtitle")
      return {
        gap:
          title.getBoundingClientRect().top -
          pill.getBoundingClientRect().bottom,
        sameSize:
          getComputedStyle(subtitle).fontSize ===
          getComputedStyle(title).fontSize,
      }
    })
    assert.ok(
      gap >= 16 && sameSize,
      "hero spacing and heading sizes at " + width
    )
    if (width === 1440) {
      const [overview, planning, support, account] = await page
        .locator(".mini-grid > article")
        .evaluateAll((cards) =>
          cards.map((card) => {
            const { x, y } = card.getBoundingClientRect()
            return { x, y }
          })
        )
      assert.ok(planning.y < overview.y && planning.x === overview.x)
      assert.ok(support.y < account.y && support.x > planning.x)
    }
    assert.equal(
      await page.locator(".showcase-grid > div:visible").count(),
      columns,
      "columns at " + width
    )
    assert.equal(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth
      ),
      true,
      "page overflow at " + width
    )
    assert.deepEqual(
      await page
        .locator(".showcase article:visible")
        .evaluateAll((cards) =>
          cards
            .filter((c) => c.scrollWidth > c.clientWidth + 1)
            .map((c) => c.textContent.slice(0, 40))
        ),
      [],
      "card overflow at " + width
    )
  }
  await page.locator(".preview-rails").waitFor()
  await page.setViewportSize({ width: 820, height: 920 })
  await button("Menu").click()
  await page
    .locator("#site-menu")
    .getByRole("link", { name: "Components" })
    .waitFor()
  await page.keyboard.press("Escape")
  await page.locator("#site-menu").waitFor({ state: "hidden" })
  await page.setViewportSize({ width: 1440, height: 900 })
  await button("Alert Dialog").click()
  await page.getByRole("alertdialog").waitFor()
  await button("Allow").click()
  await page.getByRole("alertdialog").waitFor({ state: "hidden" })
  await button("Open quick actions").click()
  await page.getByRole("menuitem", { name: "Archive" }).click()
  await button("Archived").waitFor()
  await button("View Full Report").click()
  await button("Hide Report").click()
  await page.getByLabel("Goal Name").fill("Trip")
  await button("Create Goal").click()
  await button("Goal Created").waitFor()
  await button("Cancel").click()
  assert.equal(await page.getByLabel("Goal Name").inputValue(), "")
  await page.getByRole("combobox", { name: /Preferred Currency/ }).click()
  await page.getByRole("option", { name: /EUR/ }).click()
  await page.getByText("€2500.00").waitFor()
  await button("Send message").click()
  await page.getByText(/Try the Message Scroller/).waitFor()
  await button("Reset chat").click()
  await page.getByText("Morning, SpanUI!").waitFor()
  await page.setViewportSize({ width: 390, height: 844 })
  const switchFramework = async (name) => {
    await page
      .getByRole("button", { name: /Switch framework, currently/ })
      .click()
    await page.getByRole("menuitem", { name, exact: true }).click()
    await page
      .getByRole("button", {
        name: new RegExp("Switch framework, currently " + name),
      })
      .waitFor()
  }
  const search = button("Search documentation")
  assert.equal(await search.locator("svg").isVisible(), true)
  await switchFramework("Vue")
  assert.ok(
    await page
      .locator('header button[aria-haspopup="menu"] [data-framework="vue"]')
      .isVisible()
  )
  assert.equal(page.url(), base + "/")
  const browse = page.getByRole("link", {
    name: "View Components",
    exact: true,
  })
  assert.equal(await browse.getAttribute("href"), "/standalone/vue")
  await page.reload()
  await page
    .getByRole("button", { name: /Switch framework, currently Vue/ })
    .waitFor()
  await button("Menu").click()
  assert.equal(
    await page
      .locator("#site-menu")
      .getByRole("link", { name: "Charts" })
      .getAttribute("href"),
    "/docs/components/vue/chart"
  )
  await page.keyboard.press("Escape")
  await switchFramework("React")
  assert.equal(await browse.getAttribute("href"), "/standalone/react")
  await button("Expand component examples").click()
  await page.locator(".showcase[data-expanded=true]").waitFor()
  await page
    .getByRole("switch", { name: "Enable compact notifications" })
    .click()
  await button("Show compact preview").click()
  await page.locator(".showcase-grid[inert]").waitFor()
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.getByRole("link", { name: "View Components", exact: true }).click()
  await page.waitForURL(base + "/standalone/react")
  const nav = page.getByRole("navigation", { name: "Main", exact: true })
  const links = await nav.getByRole("link").allTextContents()
  assert.deepEqual(links, [
    "Docs",
    "Components",
    "Blocks",
    "Templates",
    "Charts",
    "Theming",
    "MCP",
    "Blog",
  ])
  await nav.getByRole("link", { name: "Theming" }).click()
  await page.waitForURL(base + "/docs/theming")
  await switchFramework("Vue")
  assert.equal(page.url(), base + "/docs/theming")
  await nav.getByRole("link", { name: "Charts" }).click()
  await page.waitForURL(base + "/docs/components/vue/chart")
  await switchFramework("React")
  await page.waitForURL(base + "/docs/components/react/chart")
  assert.deepEqual(await nav.getByRole("link").allTextContents(), links)
  console.log("PASS shared header, framework logos, switching and persistence")
  console.log(
    "PASS homepage breakpoints, SpanUI controls, chat and mobile expansion"
  )
}
