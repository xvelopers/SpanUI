import assert from "node:assert/strict"
import cli from "../packages/cli/package.json" with { type: "json" }
import { frameworkIds, frameworks } from "../components/frameworks.ts"
import { decode, styles } from "../src/lib/create-theme.ts"

async function checkShowcaseStyles(page) {
  const picker = page.getByRole("group", { name: "Preview styles" })
  const trigger = picker.getByRole("button", { name: /^All styles,/ })
  const menu = picker.getByRole("menu")
  async function choose(name) {
    await trigger.click()
    await menu.getByRole("menuitem", { name, exact: true }).click()
    await menu.waitFor({ state: "hidden" })
  }
  const showcase = page.locator("#home-showcase")
  const previewSurface = showcase.locator("#home-preview")
  const examples = page.locator("#home-examples")
  const draft = examples.getByRole("textbox", { name: "Chat message" })
  const background = (el) => getComputedStyle(el).background
  const pageBackground = await page.locator(".home-page").evaluate(background)
  await trigger.click()
  assert.deepEqual(await menu.getByRole("menuitem").allTextContents(), styles)
  await page.keyboard.press("Escape")
  await menu.waitFor({ state: "hidden" })
  assert.ok(await trigger.evaluate((el) => el === document.activeElement))
  await picker.getByRole("button", { name: "Shuffle style" }).click()
  assert.notEqual(await showcase.getAttribute("data-style"), "Default")
  // Both edges should blend with the page even when the preset has a dark canvas.
  await choose("Terminal")
  assert.ok(
    await previewSurface.evaluate((el) => {
      const fade = getComputedStyle(el, "::before")
      const surface = getComputedStyle(document.documentElement).backgroundColor
      const edges = fade.backgroundImage.split("linear-gradient(").slice(1)
      return (
        edges.length === 2 &&
        edges.every((edge) => edge.includes(surface)) &&
        Number(fade.zIndex) < 0 &&
        fade.pointerEvents === "none"
      )
    })
  )
  await page.setViewportSize({ width: 1237, height: 901 })
  const backdrops = new Set()
  for (const style of styles) {
    await choose(style)
    assert.equal(
      await trigger.getAttribute("aria-label"),
      "All styles, current style " + style
    )
    assert.equal(await showcase.getAttribute("data-style"), style)
    await page.evaluate(() => document.fonts.ready)
    const split = examples.getByRole("group", { name: "Quick actions" })
    assert.ok(
      await split.evaluate((group) => {
        const [label, toggle] = group.querySelectorAll("button")
        const a = label.getBoundingClientRect()
        const b = toggle.getBoundingClientRect()
        const left = getComputedStyle(label)
        const right = getComputedStyle(toggle)
        return (
          a.height > 0 &&
          a.height === b.height &&
          a.top === b.top &&
          b.height === b.width &&
          left.borderTopRightRadius === "0px" &&
          right.borderTopLeftRadius === "0px"
        )
      }),
      style + " split button should line up at the seam"
    )
    assert.ok(
      await draft.evaluate((el) => {
        const css = getComputedStyle(el)
        return (
          el.clientHeight > 0 &&
          el.scrollHeight <= el.clientHeight + 1 &&
          css.borderWidth === "0px" &&
          css.boxShadow === "none" &&
          css.backgroundImage === "none"
        )
      }),
      style + " should show the entire draft in one composer"
    )
    assert.equal(
      await page.locator(".home-page").evaluate(background),
      pageBackground
    )
    if (["Default", "Minimal", "Rounded", "Compact"].includes(style))
      backdrops.add(await previewSurface.evaluate(background))
    const url = new URL(
      await picker.getByRole("link").getAttribute("href"),
      page.url()
    )
    assert.equal(url.pathname, "/create")
    assert.equal(url.searchParams.get("framework"), "vue")
    assert.equal(decode(url.searchParams.get("preset")).style, style)
  }
  assert.equal(backdrops.size, 4)
  await choose("Comic")
  await draft.fill("One\nTwo\nThree\nFour")
  assert.ok(
    await draft.evaluate(
      (el) =>
        getComputedStyle(el).outlineStyle === "none" &&
        getComputedStyle(el.form).outlineStyle === "solid"
    )
  )
  assert.ok(
    await draft.evaluate((el) => el.scrollHeight <= el.clientHeight + 1)
  )
  await draft.fill("A longer draft\n".repeat(12))
  assert.ok(await draft.evaluate((el) => el.scrollHeight > el.clientHeight))
  await draft.press("Shift+Enter")
  assert.ok((await draft.inputValue()).endsWith("\n\n"))
  await draft.press("Enter")
  assert.equal(await draft.inputValue(), "")
  await page.getByRole("button", { name: "Reset chat" }).click()
  await page.setViewportSize({ width: 320, height: 800 })
  await page.getByRole("button", { name: "Expand component examples" }).click()
  const notifications = examples.getByRole("button", {
    name: "Notifications",
    exact: true,
  })
  await notifications.click()
  for (const style of ["Terminal", "Studio", "Ticket"]) {
    await choose(style)
    await page.evaluate(() => document.fonts.ready)
    assert.ok(
      await notifications.evaluate(
        (el) => el.scrollWidth <= el.clientWidth + 1
      ),
      style + " mobile navigation label"
    )
  }
  await page.getByRole("button", { name: "Show compact preview" }).click()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.locator(".showcase-grid[inert]").waitFor()
  await choose("Rounded")
  const selectedBackground = await previewSurface.evaluate(background)
  const radius = (el) => getComputedStyle(el).borderTopLeftRadius
  const rounded = await examples.locator(".ui-card").first().evaluate(radius)
  await picker.getByRole("link", { name: "Customize Rounded" }).click()
  const preview = page.locator('#create-preview[data-style="Rounded"]')
  await preview.waitFor()
  assert.equal(
    await preview.locator(".ui-card").first().evaluate(radius),
    rounded
  )
  assert.equal(await preview.evaluate(background), selectedBackground)
}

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
    assert.ok(
      await page.locator("#home-showcase").evaluate((el) => {
        const bounds = el.getBoundingClientRect()
        const css = getComputedStyle(el.querySelector("#home-preview"))
        const picker = el.querySelector(".showcase-styles")
        const controls = picker.getBoundingClientRect()
        const grid = el.querySelector("#home-examples").getBoundingClientRect()
        const top = grid.top - bounds.top
        const bottom = bounds.bottom - grid.bottom
        return (
          bounds.left > 0 &&
          bounds.right < document.documentElement.clientWidth &&
          parseFloat(css.borderRadius) >= 14 &&
          top >= 100 &&
          Math.abs(top - bottom) < 2 &&
          controls.top > bounds.top &&
          controls.bottom < grid.top &&
          Math.abs(controls.left - grid.left) < 2 &&
          Math.abs(controls.right - grid.right) < 2 &&
          picker.scrollWidth <= picker.clientWidth + 1 &&
          !["fixed", "sticky"].includes(getComputedStyle(picker).position) &&
          css.overflow === "clip"
        )
      }),
      "picker inside the top padding and aligned with the cards at " + width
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
  await button("Sketch").click()
  await page.locator('#home-showcase[data-style="Sketch"]').waitFor()
  await button("Default").click()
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
  await checkShowcaseStyles(page)
  await page.goto(base + "/")
  await page
    .getByRole("button", { name: /Switch framework, currently Vue/ })
    .waitFor()
  await button("Menu").click()
  const mobile = page.locator("#site-menu")
  await mobile.getByRole("link", { name: "Docs", exact: true }).waitFor()
  assert.equal(
    await mobile.getByRole("link", { name: /^(Charts|Theming)$/ }).count(),
    0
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
    "Design",
    "MCP",
    "Blog",
  ])
  await nav.getByRole("link", { name: "Docs" }).click()
  const docs = page.getByRole("navigation", {
    name: "Documentation",
    exact: true,
  })
  await docs.getByRole("link", { name: "Theming" }).click()
  await page.waitForURL(base + "/docs/theming")
  await switchFramework("Vue")
  assert.equal(page.url(), base + "/docs/theming")
  await docs.getByRole("button", { name: "Data Display", exact: true }).click()
  await docs.getByRole("link", { name: "Chart", exact: true }).click()
  await page.waitForURL(base + "/docs/components/vue/chart")
  await switchFramework("React")
  await page.waitForURL(base + "/docs/components/react/chart")
  assert.deepEqual(await nav.getByRole("link").allTextContents(), links)
  console.log("PASS shared header, framework logos, switching and persistence")
  console.log(
    "PASS homepage breakpoints, SpanUI controls, chat and mobile expansion"
  )
}
