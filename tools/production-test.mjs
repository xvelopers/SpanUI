import { frameworks, isAdapter, nativeIds } from "../components/frameworks.ts"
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
import { checkBlog } from "./blog-test.mjs"
import { checkDesign } from "./design-test.mjs"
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
  await checkDesign(browser, base)
  await checkHomepage(page, base)
  await checkComparisons(page, base)
  await checkBlog(browser, base)
  await page.setViewportSize({ width: 1600, height: 900 })
  await page.goto(base + "/templates")
  const bloom = page.getByRole("region", { name: "Bloom Studio" })
  const pdf = page.getByRole("region", { name: "FoldPDF" })
  const screens = bloom.getByRole("navigation", {
    name: "Bloom Studio screens",
  })
  const pdfScreens = pdf.getByRole("navigation", { name: "FoldPDF screens" })
  await pdf.waitFor()
  for (const [label, prefix] of [
    ["React", "react-"],
    ["Svelte", "svelte-"],
    ["Angular", "angular-"],
    ["HTML", "html-"],
    ["Vue", ""],
  ]) {
    await bloom
      .getByRole("group", { name: "Bloom Studio framework" })
      .getByRole("button", { name: label })
      .click()
    for (const [region, slug] of [
      [bloom, "bloom-studio"],
      [pdf, "fold-pdf"],
    ]) {
      const root = "/standalone/" + prefix + slug
      await region.locator('iframe[src^="' + root + '.html"]').waitFor()
      assert.equal(
        await region.locator("a[download]").getAttribute("href"),
        root + ".zip"
      )
      await get(root + ".zip")
      await region
        .frameLocator("iframe")
        .locator(slug === "bloom-studio" ? ".metrics" : ".rail")
        .waitFor({ state: "attached" })
    }
  }
  assert.equal(
    await page.getByRole("navigation", { name: "Choose a template" }).count(),
    0
  )
  const first = await bloom.boundingBox()
  const second = await pdf.boundingBox()
  assert.ok(
    second.y >= first.y + first.height,
    "FoldPDF should follow Bloom Studio"
  )
  const template = page.frameLocator('iframe[title="Bloom Studio preview"]')
  await template.locator(".metrics").waitFor()
  await screens.getByRole("button", { name: "Teams" }).click()
  await template.locator(".team-list").waitFor()
  await screens.getByRole("button", { name: "Teams", pressed: true }).waitFor()
  await template.getByRole("button", { name: "Projects", exact: true }).click()
  await screens
    .getByRole("button", { name: "Projects", pressed: true })
    .waitFor()
  for (const [label, prefix] of [
    ["Angular", "angular-"],
    ["Vue", ""],
  ]) {
    await pdf
      .getByRole("group", { name: "FoldPDF framework" })
      .getByRole("button", { name: label })
      .click()
    await bloom
      .locator(
        'iframe[src="/standalone/' + prefix + 'bloom-studio.html#/projects"]'
      )
      .waitFor()
    await template.locator(".toolbar").waitFor()
    assert.equal(
      await bloom.locator('a[target="_blank"]').getAttribute("href"),
      "/standalone/" + prefix + "bloom-studio.html#/projects"
    )
  }
  const archive = await bloom.locator("a[download]").getAttribute("href")
  assert.equal(archive, "/standalone/bloom-studio.zip")
  const templateFiles = unzipSync(
    new Uint8Array(await (await get(archive)).arrayBuffer())
  )
  assert.ok(
    templateFiles["preview.html"] && templateFiles["spanui/layouts/app-shell.vue"]
  )
  const fold = page.frameLocator('iframe[title="FoldPDF preview"]')
  await fold.getByRole("heading", { name: "Start" }).waitFor()
  await pdfScreens.getByRole("button", { name: "Editor", exact: true }).click()
  await fold.getByRole("toolbar", { name: "Editor toolbar" }).waitFor()
  assert.equal(
    await pdf.locator("a[target='_blank']").getAttribute("href"),
    "/standalone/fold-pdf.html#/editor"
  )
  assert.equal(
    await bloom.locator("a[target='_blank']").getAttribute("href"),
    "/standalone/bloom-studio.html#/projects"
  )
  await pdfScreens
    .getByRole("button", { name: "Settings", exact: true })
    .click()
  await fold.getByRole("heading", { name: "Appearance" }).waitFor()
  await pdfScreens.getByRole("button", { name: "New document" }).click()
  await fold.getByRole("heading", { name: "New document" }).waitFor()
  await fold.getByRole("button", { name: "Back to start" }).click()
  await pdfScreens
    .getByRole("button", { name: "Start", pressed: true })
    .waitFor()
  assert.equal(
    await pdf.locator("a[download]").getAttribute("href"),
    "/standalone/fold-pdf.zip"
  )
  await get("/standalone/fold-pdf.zip")
  await page.goto(base + "/templates#fold-pdf")
  await page.reload()
  await fold.getByRole("complementary", { name: "Discover" }).waitFor()
  await page.waitForFunction(() => {
    const top = document
      .getElementById("fold-pdf-title")
      ?.getBoundingClientRect().top
    return top !== undefined && top >= 0 && top < innerHeight / 2
  })
  console.log(
    "PASS stacked templates, independent previews, deep links and ZIPs"
  )
  for (const fw of ["react", "vue", ...nativeIds]) {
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
    assert.equal(api.file, "select." + frameworks[fw].extension)
    assert.match(strFromU8(zip[api.file]), /ui-select/)
    if (isAdapter(fw)) assert.ok(zip["icons.ts"])
    else {
      assert.equal(api.schema.properties.value.bindable, true)
      await page.goto(base + asset + "--selected.html")
      await page.getByRole("combobox").getByText("Apple").waitFor()
    }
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
