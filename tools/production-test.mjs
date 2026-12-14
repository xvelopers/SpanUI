import { checkAnalytics } from "./analytics-test.mjs"
import { checkCliDocs } from "./cli-docs-test.mjs"
import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { once } from "node:events"
import { createServer } from "node:net"
import { setTimeout as delay } from "node:timers/promises"
import { fileURLToPath } from "node:url"
import { strFromU8, unzipSync } from "fflate"
import { loadEnv } from "vite"
import { chromium } from "playwright-core"
import { checkHomepage } from "./homepage-test.mjs"
import { checkComparisons } from "./comparisons-test.mjs"

const app = fileURLToPath(new URL("../", import.meta.url))
const host = "127.0.0.1"
const probe = createServer()
probe.listen(0, host)
await once(probe, "listening")
const { port } = probe.address()
await new Promise((resolve) => probe.close(resolve))
const base = "http://" + host + ":" + port
const server = spawn(process.execPath, ["scripts/serve.mjs", String(port)], {
  cwd: app,
  stdio: "inherit",
  windowsHide: true,
})
const exit = once(server, "exit")
let browser
async function get(path) {
  const response = await fetch(base + path, {
    redirect: "error",
    signal: AbortSignal.timeout(30000),
  })
  assert.equal(response.status, 200, path)
  return response
}
try {
  for (let i = 0; i < 60; i++) {
    assert.equal(
      server.exitCode,
      null,
      "Production server exited during startup"
    )
    if (await fetch(base + "/spanui.svg").catch(() => null)) break
    await delay(500)
  }
  browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || "chrome",
  })
  const page = await browser.newPage()
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  await checkAnalytics(browser, base)
  await checkCliDocs(browser, base)
  await checkHomepage(page, base)
  await checkComparisons(page, base)
  await page.setViewportSize({ width: 1600, height: 900 })
  await page.goto(base + "/templates")
  const screens = page.getByRole("navigation", { name: "Template screens" })
  const template = page.frameLocator('iframe[title="Bloom Studio preview"]')
  await template.locator(".metrics").waitFor()
  await screens.getByRole("button", { name: "Teams" }).click()
  await template.locator(".team-list").waitFor()
  await screens.getByRole("button", { name: "Teams", pressed: true }).waitFor()
  await template.getByRole("button", { name: "Projects", exact: true }).click()
  await screens
    .getByRole("button", { name: "Projects", pressed: true })
    .waitFor()
  const archive = await page.locator("a[download]").getAttribute("href")
  assert.equal(archive, "/standalone/bloom-studio.zip")
  const templateFiles = unzipSync(
    new Uint8Array(await (await get(archive)).arrayBuffer())
  )
  assert.ok(
    templateFiles["preview.html"] && templateFiles["ui/layouts/app-shell.vue"]
  )
  await page.getByRole("link", { name: "FoldPDF", exact: true }).click()
  const fold = page.frameLocator('iframe[title="FoldPDF preview"]')
  await fold.getByRole("heading", { name: "Start" }).waitFor()
  await screens.getByRole("button", { name: "Editor", exact: true }).click()
  await fold.getByRole("toolbar", { name: "Editor toolbar" }).waitFor()
  await screens.getByRole("button", { name: "Settings", exact: true }).click()
  await fold.getByRole("heading", { name: "Appearance" }).waitFor()
  await screens.getByRole("button", { name: "New document" }).click()
  await fold.getByRole("heading", { name: "New document" }).waitFor()
  await fold.getByRole("button", { name: "Back to start" }).click()
  await screens.getByRole("button", { name: "Start", pressed: true }).waitFor()
  assert.equal(
    await page.locator("a[download]").getAttribute("href"),
    "/standalone/fold-pdf.zip"
  )
  await get("/standalone/fold-pdf.zip")
  await page.reload()
  await fold.getByRole("complementary", { name: "Discover" }).waitFor()
  assert.equal(await page.locator("h1").innerText(), "FoldPDF")
  console.log("PASS template gallery, navigation and ZIPs")
  for (const fw of ["react", "vue"]) {
    const route = base + "/docs/components/" + fw + "/select"
    const res = await page.goto(route, { waitUntil: "domcontentloaded" })
    assert.equal(res.status(), 200)
    assert.equal(page.url(), route)
    await page
      .getByRole("heading", { level: 1, name: "Select", exact: true })
      .waitFor()
    const asset = "/standalone/" + fw + "-select"
    await page.goto(base + asset + ".html")
    await page.locator(".ui-select").first().click()
    await page.getByRole("option").first().waitFor()
    const zip = unzipSync(
      new Uint8Array(await (await get(asset + ".zip")).arrayBuffer())
    )
    const api = await (await get(asset + "-api.json")).json()
    assert.equal(api.file, fw === "react" ? "select.tsx" : "select.vue")
    assert.match(strFromU8(zip[api.file]), /ui-select/)
    assert.ok(zip["icons.ts"])
    console.log("PASS production", fw, "docs, interactive preview, ZIP and API")
  }
  const guide = await (await get("/llms-full.txt")).text()
  assert.match(guide, /^# SpanUI/)
  assert.match(guide, /Select/)
  assert.deepEqual(errors, [])
  console.log("PASS production /llms-full.txt")
  if (process.argv.includes("--full")) {
    await browser.close()
    browser = null
    const suites = ["pages", "forms", "form-docs", "layouts", "blocks"]
    const checks = [
      ["static-site"],
      ["html-site"],
      ["create"],
      ["parity"],
      ["gallery"],
      ["gallery-integration"],
      ["site-urls", "--all"],
      ...suites.flatMap((name) => [[name], [name, "--standalone"]]),
    ]
    for (const [name, ...args] of checks) {
      console.log("Running", name, ...args)
      const child = spawn(process.execPath, [name + "-test.mjs", ...args], {
        cwd: fileURLToPath(new URL(".", import.meta.url)),
        env: {
          ...process.env,
          PREVIEW_URL: base,
          VITE_SITE_URL:
            loadEnv("production", app, "VITE_").VITE_SITE_URL ||
            "https://spanui.com",
        },
        stdio: "inherit",
        windowsHide: true,
      })
      const [code] = await once(child, "exit")
      assert.equal(code, 0, [name, ...args].join(" "))
    }
  }
} finally {
  await browser?.close()
  if (server.exitCode === null) server.kill()
  await exit
}
