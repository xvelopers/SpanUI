import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { unzipSync, strFromU8 } from "fflate"
import { chromium } from "playwright-core"
import {
  checkExports,
  mockClipboard,
  useStandaloneScripts,
} from "./block-exports-test.mjs"

const base = process.env.PREVIEW_URL || "http://127.0.0.1:4000"
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
})
const page = await browser.newPage()
const errors = []
page.on("pageerror", (error) => errors.push(error.message))
page.setDefaultTimeout(7500)
await mockClipboard(page)
await useStandaloneScripts(page)
const modules = [
  ["use-form", "use-form", "block-form-profile"],
  ["use-field-array", "field-array", "block-form-invites"],
  ["create-form", "form-validation", "api-create-form"],
  ["validators", "validators", "block-form-registration"],
  ["schema-adapter", "schema-adapter", "api-schema-adapter"],
  ["form-persistence", "form-persistence", "api-form-persistence"],
]
function href(fw, slug) {
  return (
    "/docs/" +
    (slug.startsWith("use-")
      ? fw === "vue"
        ? "composables"
        : "hooks"
      : "utilities/" + fw) +
    "/" +
    slug
  )
}
const mobile = { width: 375, height: 800 }
const desktop = { width: 1280, height: 840 }
async function checkPage(fw, slug, id, demo) {
  const url = href(fw, slug)
  await page.setViewportSize(desktop)
  const response = await page.goto(base + url, { timeout: 35000 })
  assert.equal(response.status(), 200)
  assert.equal(page.url(), base + url)
  const article = page.locator("article")
  assert.equal(
    await page.locator("aside nav a[aria-current=page]").getAttribute("href"),
    url
  )
  const other = fw === "vue" ? "react" : "vue"
  assert.equal(
    await article
      .locator("nav[aria-label=Framework] a:not([aria-current])")
      .getAttribute("href"),
    href(other, slug)
  )
  const preview = article.locator("[data-slot=standalone-example]")
  const frame = preview.frameLocator("iframe")
  await frame.locator("form").waitFor()
  if (!process.argv.includes("--standalone")) {
    await checkExports(preview, fw + "-" + demo)
    const moduleKey = fw + "-module-" + id
    await checkExports(article.locator("[data-slot=module-actions]"), moduleKey)
    const files = unzipSync(
      await readFile(
        new URL(
          "../public/standalone/" + moduleKey + ".zip",
          import.meta.url
        )
      )
    )
    assert.ok(files[id + ".ts"])
    for (const code of Object.values(files)) {
      for (const [, name] of strFromU8(code).matchAll(/from "\.\/([a-z-]+)"/g))
        assert.ok(files[name + ".ts"])
    }
    if (slug.startsWith("use-")) {
      await page.getByRole("button", { name: "Search documentation" }).click()
      await page
        .getByRole("combobox", { name: "Search documentation" })
        .fill(slug === "use-form" ? "useForm" : "useFieldArray")
      await page.locator('dialog [role=option][href="' + url + '"]').waitFor()
      await page.keyboard.press("Escape")
    } else {
      const src = await article
        .locator('a[download][href$=".js"]')
        .getAttribute("href")
      assert.ok(
        await page.evaluate(
          async (path) => Object.keys(await import(path)).length > 0,
          src
        )
      )
    }
  }
  await page.setViewportSize(mobile)
  assert.equal(
    await article
      .locator('nav[aria-label="Form API"] a[aria-current=page]')
      .getAttribute("href"),
    url
  )
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth
    )
  )
  await preview.scrollIntoViewIfNeeded()
  assert.ok(
    await frame
      .locator("html")
      .evaluate((el) => el.scrollWidth <= el.clientWidth)
  )
  if (slug === "form-persistence") {
    const note = frame.locator("[name=note]")
    await note.fill("A test draft")
    await page.waitForFunction(() =>
      sessionStorage.getItem("pureui:demo:note")?.includes("A test draft")
    )
    await page.reload()
    await preview.scrollIntoViewIfNeeded()

    await frame.locator("form").waitFor()
    await page.waitForFunction(
      () =>
        document
          .querySelector("iframe")
          ?.contentDocument?.querySelector("textarea")?.value === "A test draft"
    )
    await frame.locator("[type=reset]").click()
    await page.waitForFunction(
      () => !sessionStorage.getItem("pureui:demo:note")
    )
  } else if (slug === "schema-adapter" || slug === "create-form") {
    const input = frame.locator("input").first()
    const schema = slug === "schema-adapter"
    await input.fill(schema ? "PureUI" : "bad")
    await frame.locator("[type=submit]").click()
    await frame.locator("[aria-invalid=true]").waitFor()
    await input.fill(schema ? "My workspace" : "alex@example.com")
    await frame.locator("[type=submit]").click()
    await frame
      .locator("output")
      .filter({ hasText: /accepted|Valid email/ })
      .waitFor()
  }
  assert.deepEqual(errors, [])
  console.log("PASS", url)
}
try {
  for (const fw of ["react", "vue"]) {
    await page.emulateMedia({ colorScheme: fw === "react" ? "light" : "dark" })
    for (const item of modules) await checkPage(fw, ...item)
  }
} finally {
  await browser.close()
}
