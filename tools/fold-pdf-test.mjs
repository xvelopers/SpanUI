import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { unzipSync } from "fflate"
import { projectFile, projectSuffix } from "../components/layouts.ts"

export async function checkFoldPDF(browser, base, prefix = "") {
  const files = unzipSync(
    await readFile(new URL(prefix + "fold-pdf.zip", base))
  )
  const url = new URL(prefix + "fold-pdf.html", base)
  assert.deepEqual(Buffer.from(files["preview.html"]), await readFile(url))
  for (const id of [
    "app-shell",
    "dashboard-layout",
    "grid",
    "button",
    "card",
    "native-select",
    "segmented-control",
    "slider",
    "command",
    "kbd",
    "dialog",
    "dropdown-menu",
  ]) {
    assert.deepEqual(
      Buffer.from(
        files[(prefix ? "widgets-src/" : "") + projectFile(id + ".vue")]
      ),
      await readFile(new URL("vue-" + id + projectSuffix(id), base)),
      id
    )
  }
  const page = await browser.newPage({
    offline: true,
    viewport: { width: 1440, height: 900 },
  })
  page.setDefaultTimeout(4500)
  const errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("request", (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click()
  await page.goto(url.href)
  await click("Search tools")
  const palette = page.getByRole("dialog", { name: "Command palette" })
  const search = palette.getByRole("combobox")
  await search.waitFor()
  assert.equal((await palette.boundingBox()).width, 512)
  assert.ok(await search.evaluate((el) => el === document.activeElement))
  assert.equal(await palette.getByRole("group").count(), 4)
  await page.keyboard.press("ArrowDown")
  assert.equal(
    await palette.locator('[data-active="true"]').innerText(),
    "New from template"
  )
  await search.fill("missing action")
  await palette.getByText("No matching actions.").waitFor()
  await search.fill("Discover")
  assert.equal(await palette.getByRole("option").count(), 1)
  await page.keyboard.press("Escape")
  await palette.waitFor({ state: "hidden" })
  assert.ok(
    await page
      .getByRole("button", { name: "Search tools", exact: true })
      .evaluate((el) => el === document.activeElement)
  )
  await page.getByRole("button", { name: /^Windows/ }).click()
  await page.getByRole("dialog", { name: "FoldPDF for Windows" }).waitFor()
  await page.keyboard.press("Escape")
  await page.getByRole("dialog").waitFor({ state: "hidden" })
  await click("Show 11 more tools")
  assert.equal(await page.locator("#tools button").count(), 15)
  await click("Show fewer tools")
  await click("Editor tools")
  const toolbox = page.getByRole("region", { name: "Editor tools" })
  await toolbox.getByRole("button", { name: /^Measure/i }).click()
  await toolbox.getByRole("button", { name: /^Cleanup/i }).click()
  assert.equal(await toolbox.locator("[aria-pressed]").count(), 39)
  await page.getByLabel("Search editor tools").fill("rectangle")
  await toolbox.getByRole("button", { name: "Rectangle" }).click()
  await page.getByLabel("Stroke width").selectOption({ label: "4px" })
  const paper = await page.locator(".paper").first().boundingBox()
  await page.mouse.move(paper.x + 70, paper.y + 70)
  await page.mouse.down()
  await page.mouse.move(paper.x + 210, paper.y + 140)
  await page.mouse.up()
  const marks = page.locator("[data-mark]")
  assert.equal(await marks.first().getAttribute("stroke-width"), "4")
  await click("Undo")
  assert.equal(await marks.count(), 0)
  await click("Redo")
  assert.equal(await marks.count(), 1)
  await page.keyboard.press("t")
  await click("bold")
  await page.mouse.click(paper.x + 90, paper.y + 94)
  await page.getByLabel("Annotation text").fill("Review draft")
  await click("Place on page")
  await page.locator("svg text").filter({ hasText: "Review draft" }).waitFor()
  await click("Editor settings")
  await page.getByText("Dark", { exact: true }).click()
  await click("Blue accent")
  assert.equal(
    await page.locator(".workspace").getAttribute("data-theme"),
    "dark"
  )
  await page.getByText("Ollama", { exact: true }).click()
  await page
    .getByLabel("Endpoint", { exact: false })
    .fill("http://localhost:11434")
  await page.getByText("Light", { exact: true }).click()
  await click("Back from settings")
  await click("Undo")
  assert.equal(await marks.count(), 1)
  await click("Back to start")
  await click("Create a blank PDF")
  await page.getByLabel("Pages", { exact: true }).fill("2")
  await page.getByText("Landscape", { exact: true }).click()
  await click("Create blank")
  await page.getByLabel("Page 2", { exact: true }).fill("Offline draft")
  const sheet = await page.locator(".paper").first().boundingBox()
  assert.ok(sheet.width > sheet.height)
  await page.emulateMedia({ media: "print" })
  assert.equal(await page.locator("[data-shell-nav]").isVisible(), false)
  assert.equal(
    await page.locator(".printed").last().innerText(),
    "Offline draft"
  )
  await page.emulateMedia({ media: "screen" })
  await page.keyboard.press("Control+k")
  await page.getByRole("combobox").fill("merge")
  await page.keyboard.press("Enter")
  const chooser = page.waitForEvent("filechooser")
  await click("Choose a PDF")
  await (
    await chooser
  ).setFiles(
    ["one.pdf", "two.pdf"].map((name) => ({
      name,
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4"),
    }))
  )
  await page.getByRole("button", { name: "Move down" }).first().click()
  assert.equal(
    await page.locator(".queue .truncate").first().innerText(),
    "two.pdf"
  )
  await click("Resume draft")
  assert.equal(
    await page.getByLabel("Page 2", { exact: true }).inputValue(),
    "Offline draft"
  )
  await click("Back to start")
  await page.setViewportSize({ width: 390, height: 844 })
  await page.locator("aside").waitFor({ state: "hidden" })
  await click("Toggle Discover")
  await page.getByText("Get FoldPDF everywhere").waitFor()
  await click("Close Discover")
  await click("Command palette")
  await search.waitFor()
  assert.ok((await palette.boundingBox()).width <= 366)
  await click("Close command palette")
  await click("Show sidebar")
  await click("New document")
  await page.getByRole("heading", { name: "New document" }).waitFor()
  assert.ok(
    await page
      .locator("main")
      .evaluate((el) => el.scrollWidth <= el.clientWidth)
  )
  assert.deepEqual(errors, [])
  await page.close()
  console.log(
    "PASS FoldPDF offline ZIP, tool queue, drafts and mobile navigation"
  )
}
