import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { chromium } from "playwright-core"

import { bundleFixture } from "./bundle-fixture.mjs"
import { vueModule } from "./exports.mjs"

async function entry(fw, mode) {
  const name = "workflows." + (fw === "react" ? "jsx" : "vue")
  let app = await readFile(
    new URL("./test-apps/" + name, import.meta.url),
    "utf8"
  )
  if (mode === "standalone")
    app = app.replace('"./use-form"', '"./module-use-form"')
  if (fw === "react") return app
  return (
    vueModule(app, name).script.replace("export default ", "const App = ") +
    `
    import {createApp} from "vue"
    createApp(App).mount("main")
  `
  )
}

async function dashboard(page) {
  const ids = page.locator("tbody td:first-child")
  await ids.first().waitFor()
  assert.deepEqual(await ids.allTextContents(), ["001", "002"])
  for (const [filter, expected] of [
    ["Paid", ["002"]],
    ["Open", ["001"]],
    ["All", ["001", "002"]],
  ]) {
    await page.locator(".ui-select").click()
    await page.getByRole("option", { name: filter, exact: true }).click()
    await page.getByRole("cell", { name: expected[0] }).waitFor()
    assert.deepEqual(await ids.allTextContents(), expected)
  }
}

async function customer(page) {
  await page.locator("[name=customer]").fill("Ada")
  const city = page.getByRole("combobox", { name: "City" })
  await city.fill("am")
  await page.getByText("Loading", { exact: true }).waitFor()
  await page.evaluate(() =>
    window.resolveCities(["Utrecht", "Amsterdam", "Amersfoort"])
  )
  await page.getByRole("option", { name: "Amsterdam" }).waitFor()
  assert.deepEqual(
    await page
      .getByRole("listbox", { name: "Cities" })
      .getByRole("option")
      .allTextContents(),
    ["Amsterdam", "Amersfoort"]
  )
  await city.press("ArrowDown")
  await city.press("Enter")
  assert.equal(await city.inputValue(), "Amersfoort")
  await page.getByRole("button", { name: "Save" }).click()
  await page.waitForFunction(() => window.saved.length === 1)
  assert.deepEqual(await page.evaluate(() => window.saved), [
    { customer: "Ada", city: "Amersfoort" },
  ])
}

async function checkout(page) {
  const delivery = page.getByRole("checkbox", { name: "Delivery" })
  const address = page.locator("input[name=address]")
  const order = page.getByRole("button", { name: "Order" })
  await delivery.check()
  await order.click()
  await page.locator("input[name=address][aria-invalid=true]").waitFor()
  assert.equal(await page.evaluate(() => window.saved.length), 1)
  await address.fill("Main Street 12")
  await order.click()
  await page.waitForFunction(() => window.saved.length === 2)
  await delivery.uncheck()
  await address.waitFor({ state: "detached" })
  await order.click()
  await page.waitForFunction(() => window.saved.length === 3)
  assert.deepEqual(await page.evaluate(() => window.saved.slice(1)), [
    { delivery: "on", address: "Main Street 12" },
    {},
  ])
}

const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
})
try {
  for (const fw of ["react", "vue"])
    for (const mode of ["standalone", "modular"]) {
      const { script, css } = await bundleFixture(
        fw,
        mode,
        await entry(fw, mode)
      )
      const page = await browser.newPage()
      page.setDefaultTimeout(5000)
      const errors = []
      page.on("pageerror", (error) => errors.push(error.message))
      await page.setContent("<style>" + css + "</style><main></main>")
      await page.evaluate(() => {
        window.statuses = ["All", "Open", "Paid"].map((value) => ({
          value,
          label: value,
        }))
        window.invoices = [
          { id: "001", status: "Open" },
          { id: "002", status: "Paid" },
        ]
        window.cities = new Promise((resolve) => {
          window.resolveCities = resolve
        })
        window.saved = []
        window.save = (data) => {
          window.saved.push(Object.fromEntries(data))
        }
      })
      await page.addScriptTag({ content: script })
      for (const test of [dashboard, customer, checkout]) {
        try {
          await test(page)
        } finally {
          assert.deepEqual(errors, [])
        }
        console.log("PASS", fw, mode, test.name)
      }
      await page.close()
    }
} finally {
  await browser.close()
}
