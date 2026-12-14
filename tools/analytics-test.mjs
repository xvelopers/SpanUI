import assert from "node:assert/strict"

// Exercise the real hostname guard against a local build. Never send test
// traffic to the live property in CI.
export async function checkAnalytics(browser, base) {
  const page = await browser.newPage()
  const site = "https://spanui.com"
  const id = "G-J12BGXM5XX"
  const external = []
  const button = (name) => page.getByRole("button", { name, exact: true })
  const commands = () =>
    page.evaluate(() =>
      (window.dataLayer || []).map((item) => Array.from(item))
    )
  const views = async () =>
    (await commands()).filter((item) => item[1] === "page_view")
  page.setDefaultTimeout(12000)
  try {
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url())
      if (url.origin === base) return route.continue()
      if (url.origin === site) {
        const response = await route.fetch({
          url: base + url.pathname + url.search,
        })
        return route.fulfill({ response })
      }
      external.push(url.href)
      return route.fulfill({ contentType: "application/javascript", body: "" })
    })
    await page.goto(base + "/docs", { waitUntil: "networkidle" })
    assert.equal(await button("Allow analytics").count(), 0)
    await page.goto(site + "/docs?q=private#credits")
    await button("Decline").waitFor()
    assert.deepEqual(external, [])
    await button("Decline").click()
    await button("Cookie settings").waitFor()
    await page.reload()
    await button("Cookie settings").waitFor()
    assert.deepEqual(external, [])
    await button("Cookie settings").click()
    await button("Allow analytics").click()
    await page.waitForFunction(() =>
      window.dataLayer?.some((item) => item[1] === "page_view")
    )
    await page.waitForLoadState("networkidle")
    assert.deepEqual(external, [
      "https://www.googletagmanager.com/gtag/js?id=" + id,
    ])
    const config = (await commands()).find(([cmd]) => cmd === "config")
    assert.equal(config[1], id)
    assert.equal(config[2].send_page_view, false)
    assert.equal((await views())[0][2].page_location, site + "/docs")
    assert.ok(!JSON.stringify(await commands()).includes("private"))
    await page.locator('.primary-nav a[href="/docs/mcp"]').click()
    await page.waitForFunction(() =>
      window.dataLayer?.some((item) =>
        item[2]?.page_location?.endsWith("/docs/mcp")
      )
    )
    assert.deepEqual(
      (await views()).map((item) => item[2].page_location),
      [site + "/docs", site + "/docs/mcp"]
    )
    assert.equal((await views())[1][2].page_title, "MCP · SpanUI")
    assert.equal(external.length, 1)
    await page.reload()
    await button("Cookie settings").waitFor()
    await page.waitForLoadState("networkidle")
    assert.equal((await views()).length, 1)
    assert.equal(external.length, 2)
    await page
      .context()
      .addCookies(
        ["_ga", "_ga_" + id.slice(2)].flatMap((name) => [
          { name, value: "test", url: site },
          { name, value: "test", domain: ".spanui.com", path: "/" },
        ])
      )
    await button("Cookie settings").click()
    await button("Decline").click()
    assert.equal(
      await page.evaluate((id) => window["ga-disable-" + id], id),
      true
    )
    assert.ok(
      !(await page.context().cookies()).some((c) => c.name.startsWith("_ga"))
    )
    await page.reload()
    await button("Cookie settings").waitFor()
    assert.equal(external.length, 2)
    assert.deepEqual(await commands(), [])
    console.log(
      "PASS Analytics opt-in, route changes, URL filtering, reload and withdrawal"
    )
  } finally {
    await page.close()
  }
}
