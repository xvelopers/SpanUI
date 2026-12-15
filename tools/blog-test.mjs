import assert from "node:assert/strict"
import { strFromU8, unzipSync } from "fflate"
import { posts, blogPaths } from "../src/lib/blog.ts"
import { mockClipboard } from "./block-exports-test.mjs"

export async function checkBlog(browser, base) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 850 } })
  page.setDefaultTimeout(7500)
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  await mockClipboard(page)
  try {
    const sitemap = await (await fetch(base + "/sitemap.xml")).text()
    const response = await page.goto(base + "/blog")
    const index = await response.text()
    assert.equal(response.status(), 200)
    assert.ok(sitemap.includes("/blog</loc>"))
    const titles = new Set()
    const descriptions = new Set()
    for (const { href } of posts) {
      assert.ok(
        index.includes('href="' + href + '"'),
        href + " missing from prerendered blog"
      )
      const result = await fetch(base + href, { redirect: "manual" })
      assert.equal(result.status, 200, href)
      const pending = result.headers.get("X-Robots-Tag") === "noindex"
      assert.equal(sitemap.includes(href + "</loc>"), !pending, href)
      if (!href.startsWith("/blog/")) assert.equal(pending, false, href)
      const html = await result.text()
      const title = html.match(/<title>(.+?)<\/title>/)?.[1]
      const description = html.match(
        /<meta name="description" content="([^"]+)"/
      )?.[1]
      assert.ok(title && !titles.has(title), href)
      assert.ok(description && !descriptions.has(description), href)
      titles.add(title)
      descriptions.add(description)
      assert.match(html, /property="og:type" content="article"/)
      const data = JSON.parse(
        html.match(
          /<script type="application\/ld\+json">([\s\S]+?)<\/script>/
        )?.[1] ?? "null"
      )
      assert.equal(data?.["@type"], "BlogPosting", href)
      assert.equal(new URL(data.url).pathname, href)
    }
    const main = page.getByRole("navigation", { name: "Main", exact: true })
    const filters = page.getByRole("group", { name: "Article categories" })
    await filters.getByRole("button", { name: "Comparisons" }).click()
    assert.equal(await page.locator("main h2").count(), 2)
    await page
      .getByRole("searchbox", { name: "Search articles" })
      .fill("modest")
    assert.equal(await page.locator("main h2").count(), 1)
    await page.locator('main a[href="/compare/modest-ui"]').click()
    await page.locator("article[data-comparison]").waitFor()
    await main.locator('a[href="/blog"][aria-current="page"]').waitFor()
    assert.equal(await page.locator(".docs-rail").count(), 0)
    await page.getByRole("link", { name: "All articles" }).click()
    await filters.getByRole("button", { name: "CSS Next" }).click()
    assert.equal(await page.locator("main h2").count(), 3)
    await page
      .getByRole("searchbox", { name: "Search articles" })
      .fill("empty-query")
    await page.getByRole("button", { name: "Clear filters" }).click()
    assert.equal(await page.locator("main h2").count(), posts.length)
    await page.getByRole("button", { name: "Search documentation" }).click()
    await page
      .getByRole("combobox", { name: "Search documentation" })
      .fill("grid lanes")
    await page.getByRole("option", { name: /Grid Lanes/ }).click()
    await page.waitForURL(base + "/blog/css-grid-lanes")
    await page.setViewportSize({ width: 360, height: 800 })
    for (const { href, art } of blogPaths) {
      await page.goto(base + href)
      const highlighted =
        'pre.highlighted-source [data-line] [style*="--shiki-dark"]'
      for (const snippet of await page.locator("article .source-panel").all()) {
        await snippet.scrollIntoViewIfNeeded()
        await snippet.locator(highlighted).first().waitFor()
        await snippet.getByRole("button").click()
        const text = await snippet.locator("pre code").textContent()
        await page.waitForFunction((value) => window.lastCopy === value, text)
      }
      const preview = page.locator("article .example-frame")
      const demo = preview.frameLocator("iframe")
      await preview.getByRole("button", { name: "Code", exact: true }).click()
      await preview.locator(highlighted).first().waitFor()
      const source = await preview.locator("pre code").textContent()
      await preview
        .getByRole("button", { name: "Preview", exact: true })
        .click()
      if (art === "updates") {
        await demo.getByRole("switch").click()
        continue
      }
      const url = await preview.locator(".open-preview").getAttribute("href")
      assert.equal(await (await fetch(base + url)).text(), source)
      const zip = await preview.locator(".download-link").getAttribute("href")
      const files = unzipSync(
        new Uint8Array(await (await fetch(base + zip)).arrayBuffer())
      )
      assert.equal(strFromU8(files["index.html"]), source)
      await preview
        .getByRole("button", { name: "Copy code", exact: true })
        .click()
      await page.waitForFunction(
        () =>
          window.lastCopy ===
          document.querySelector("article iframe").getAttribute("srcdoc")
      )
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth
        ),
        href
      )
      if (art === "functions") {
        await demo.getByRole("slider").fill("8")
        await demo.locator("output").filter({ hasText: "24px" }).waitFor()
      }
      if (art === "anchor") {
        await demo.getByRole("checkbox").check()
        await demo.getByRole("button").focus()
        await demo.getByRole("tooltip").waitFor()
        await page.keyboard.press("Escape")
        await demo.getByRole("tooltip").waitFor({ state: "hidden" })
      }
      if (art === "frameworks") {
        const pin = demo.getByRole("button", { name: "Pin project" })
        await demo.locator("output").filter({ hasText: /^Unpinned$/ }).waitFor()
        assert.equal(await pin.getAttribute("aria-pressed"), "false")
        await pin.press("Space")
        await demo.locator("output").filter({ hasText: /^Pinned$/ }).waitFor()
        assert.equal(await pin.getAttribute("aria-pressed"), "true")
      }
      if (art === "native") {
        await demo.getByRole("button", { name: "View invitation" }).click()
        await demo.getByRole("dialog").waitFor()
        await page.keyboard.press("Escape")
        await demo.getByRole("dialog").waitFor({ state: "hidden" })
      }
    }
    await page.goto(base + "/blog")
    await page.getByRole("button", { name: "Menu", exact: true }).click()
    const menu = page.locator("#site-menu")
    await menu.locator('a[href="/blog"]').waitFor()
    assert.equal(await menu.getByRole("link", { name: "Forms" }).count(), 0)
    await page.setViewportSize({ width: 1366, height: 850 })
    for (const framework of ["react", "vue"]) {
      await page.goto(base + "/docs/forms/" + framework)
      const docs = page.getByRole("navigation", {
        name: "Documentation",
        exact: true,
      })
      await docs
        .locator('a[href="/docs/forms/' + framework + '/validation"]')
        .waitFor()
      assert.equal(
        await docs.getByText("Comparisons", { exact: true }).count(),
        0
      )
    }
    assert.deepEqual(errors, [])
    console.log(
      "PASS blog metadata, search, filters, highlighted snippets, demo exports, mobile layout and forms navigation"
    )
  } finally {
    await page.close()
  }
}
