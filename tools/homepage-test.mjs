import assert from "node:assert/strict"

export async function checkHomepage(page, base) {
  const button = (name) => page.getByRole("button", { name, exact: true })
  const home = await page.goto(base + "/")
  assert.equal(home.status(), 200)
  await page.getByRole("heading", { level: 1, name: /Foundation/ }).waitFor()
  await page.evaluate(() => document.fonts.ready)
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
    .locator("#home-menu")
    .getByRole("link", { name: "Components" })
    .waitFor()
  await page.keyboard.press("Escape")
  await page.locator("#home-menu").waitFor({ state: "hidden" })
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
  console.log(
    "PASS homepage breakpoints, SpanUI controls, chat and mobile expansion"
  )
}
