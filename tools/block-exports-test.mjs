import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"

// Keep the preview HTML, fonts and viewport identical. Only swap the module
// graph for the one compiled from the generated single-file exports.
export async function useStandaloneScripts(page) {
  if (!process.argv.includes("--standalone")) return
  await page.route(/\/standalone\/[\w.-]+\.js$/, async (route) => {
    const file = new URL(route.request().url()).pathname.split("/").pop()
    const url = new URL("./fixtures/single-dist/" + file, import.meta.url)
    await route.fulfill({
      path: fileURLToPath(url),
      contentType: "text/javascript",
    })
  })
}

export async function checkPageHeader(header) {
  assert.equal((await header.boundingBox()).height, 56)
  const title = header.locator(":scope > :is(h1, [data-page-title]):visible")
  assert.deepEqual(
    await title.evaluate((el) => {
      const divider = getComputedStyle(el, "::before")
      return [
        divider.width,
        divider.height,
        getComputedStyle(el).borderInlineStartWidth,
      ]
    }),
    ["1px", "16px", "0px"]
  )
}

export async function mockClipboard(page) {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text) => {
          window.lastCopy = text
        },
      },
    })
  )
}

export async function checkExports(section, key, modularSuffix = "") {
  const page = section.page()
  const prefix = "/standalone/" + key
  assert.equal(
    await section.locator('a[download][href$=".zip"]').getAttribute("href"),
    prefix + ".zip"
  )
  for (const [label, suffix] of [
    ["Copy standalone", "-standalone"],
    ["Copy modular", modularSuffix],
  ]) {
    const url = new URL(
      "../public" + prefix + suffix + ".txt",
      import.meta.url
    )
    const expected = await readFile(url, "utf8")
    await page.evaluate(() => {
      window.lastCopy = null
    })
    if (label === "Copy modular")
      await section.getByRole("button", { name: "Copy options" }).click()
    await section
      .getByRole(label === "Copy standalone" ? "button" : "menuitem", {
        name: label,
        exact: true,
      })
      .click()
    await page.waitForFunction(() => window.lastCopy !== null)
    assert.equal(
      await page.evaluate(() => window.lastCopy),
      expected,
      key + " " + label
    )
  }
}
