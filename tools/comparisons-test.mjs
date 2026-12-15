import assert from "node:assert/strict"
import { checkOnboarding } from "./onboarding-test.mjs"
import { checkExports, mockClipboard } from "./block-exports-test.mjs"

export async function checkComparisons(page, base) {
  await mockClipboard(page)
  const targets = new Map([
    ["/", "React, Vue, Svelte, Angular &amp; HTML Components Without Tailwind"],
  ])
  for (const [id, name] of [
    ["react", "React"],
    ["vue", "Vue"],
    ["svelte", "Svelte"],
    ["angular", "Angular"],
  ]) {
    targets.set(
      "/standalone/" + id,
      "Copy-Paste " + name + " Components Without Tailwind"
    )
    targets.set(
      "/docs/components/" + id + "/carousel",
      name + " Carousel Without a Library"
    )
    if (id === "svelte" || id === "angular") continue
    targets.set(
      "/docs/forms/" + id + "/validation",
      name + " Form Validation Without a Library"
    )
  }
  const descriptions = new Set()
  function checkHead(html, path, title) {
    const head = html.split("<body")[0]
    assert.ok(head.match(/<title>(.*?)<\/title>/)?.[1].includes(title), path)
    const description = head.match(
      /<meta name="description" content="([^"]+)"/
    )?.[1]
    assert.ok(
      description && !descriptions.has(description),
      path + " needs a unique description"
    )
    descriptions.add(description)
  }
  for (const [path, title] of targets) {
    const response = await fetch(base + path)
    assert.equal(response.status, 200)
    checkHead(await response.text(), path, title)
  }
  const paths = [
    [
      "/docs/shadcn-without-tailwind",
      "react-dialog--close-button",
      "shadcn without Tailwind",
    ],
    [
      "/docs/shadcn-vue-without-tailwind",
      "vue-switch--description",
      "shadcn-vue alternative",
    ],
    ["/compare/shadcn", "react-carousel--size", "SpanUI vs shadcn/ui"],
  ]
  const sitemap = await (await fetch(base + "/sitemap.xml")).text()
  for (const [path, key, title] of paths) {
    assert.ok(sitemap.includes(path + "</loc>"), path)
    const response = await page.goto(base + path)
    assert.equal(response.status(), 200)
    checkHead(await response.text(), path, title)
    const article = page.locator("article[data-comparison]")
    assert.ok((await article.locator("h1").innerText()).includes(title))
    const preview = article.locator('[data-slot="standalone-example"]')
    const frame = preview.frameLocator("iframe")
    await preview.scrollIntoViewIfNeeded()
    if (key.startsWith("react-dialog")) {
      await frame.getByRole("button", { name: "Open dialog" }).click()
      await frame.getByRole("dialog").waitFor()
      await page.keyboard.press("Escape")
      await frame.getByRole("dialog").waitFor({ state: "hidden" })
    } else if (key.startsWith("vue-switch")) {
      const toggle = frame.getByRole("switch")
      await toggle.click()
      assert.equal(await toggle.isChecked(), true)
    } else {
      await frame.getByRole("button", { name: "Next" }).click()
      await frame
        .getByRole("button", { name: "Previous", disabled: false })
        .waitFor()
    }
    await preview.getByRole("button", { name: "Code", exact: true }).click()
    await preview.locator("pre code").waitFor()
    await checkExports(preview, key)
    await page.setViewportSize({ width: 360, height: 800 })
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      ),
      path
    )
    await page.setViewportSize({ width: 1280, height: 720 })
  }
  await page
    .locator('article a[href="/docs/shadcn-vue-without-tailwind"]')
    .click()
  await page.waitForURL(base + paths[1][0])
  await page
    .getByRole("button", { name: /Switch framework, currently Vue/ })
    .click()
  await page.getByRole("menuitem", { name: "React", exact: true }).click()
  await page.waitForURL(base + paths[0][0])
  await page.locator("article h1").filter({ hasText: paths[0][2] }).waitFor()
  console.log(
    "PASS comparison pages, live demos, both copy formats and framework navigation"
  )
  await checkOnboarding(page, base)
}
