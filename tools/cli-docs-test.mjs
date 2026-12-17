import assert from "node:assert/strict"
import { frameworkIds, frameworks } from "../components/frameworks.ts"

export async function checkCliDocs(browser, base) {
  const page = await browser.newPage({
    viewport: { width: 1080, height: 840 },
  })
  page.setDefaultTimeout(12000)
  try {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async (text) => {
            window.lastCommand = text
          },
        },
      })
    })
    async function copy(command) {
      const button = page.getByRole("button", {
        name: "Copy " + command,
        exact: true,
      })
      await button.waitFor()
      await page.evaluate(() => {
        window.lastCommand = null
      })
      await button.click()
      await page.waitForFunction((text) => window.lastCommand === text, command)
    }
    async function checkAddCommands(command, framework) {
      const details = page.locator(".framework-override")
      const summary = details.locator("summary")
      assert.equal(await details.getAttribute("open"), null)
      assert.ok(
        (await summary.innerText()).includes(frameworks[framework].label)
      )
      await copy(command)
      await summary.click()
      await copy(command + " -f " + framework)
      await summary.click()
    }
    const init = "npx spanui@latest init"
    for (const route of ["/", "/docs", "/docs/installation"]) {
      await page.goto(base + route, { waitUntil: "networkidle" })
      if (route === "/") {
        assert.equal(
          await page.locator(".hero > .hero-install + h1").count(),
          1
        )
        assert.equal(await page.locator(".hero .cli-command").count(), 1)
        await page.setViewportSize({ width: 360, height: 800 })
        await page.locator(".hero .cli-command").click()
        await page.waitForFunction((text) => window.lastCommand === text, init)
        await page.setViewportSize({ width: 1080, height: 840 })
      } else {
        await copy(init)
      }
      if (route === "/docs") {
        await checkAddCommands("npx spanui@latest add button", "react")
      }
    }
    for (const fw of frameworkIds) {
      const { label, extension } = frameworks[fw]
      const selector = page.getByRole("button", {
        name: /Switch framework, currently/,
      })
      if (
        !(await selector.getAttribute("aria-label"))?.includes(
          "currently " + label + " "
        )
      ) {
        await selector.click()
        await page.getByRole("menuitem", { name: label, exact: true }).click()
      }
      await page
        .getByRole("heading", { name: "3. Use it in " + label, exact: true })
        .waitFor()
      await checkAddCommands("npx spanui@latest add button", fw)
      await copy("npx spanui@latest add components")
      const tree = await page
        .locator("#file-structure ~ pre")
        .first()
        .innerText()
      assert.ok(tree.startsWith(fw === "html" ? "spanui/" : "src/spanui/"))
      assert.ok(tree.includes("components/"))
      assert.ok(tree.includes("card." + extension))
      assert.equal(tree.includes("layouts/"), fw === "react" || fw === "vue")
      const guide = page.locator(".guide-article")
      const text = await guide.innerText()
      assert.ok(
        text.includes(
          (fw === "html" ? "spanui/components/" : "src/spanui/components/") +
            "button." +
            extension
        )
      )
      for (const other of frameworkIds.filter((id) => id !== fw)) {
        assert.ok(
          !new RegExp("button\\." + frameworks[other].extension + "\\b").test(
            text
          )
        )
      }
      await page.setViewportSize({ width: 320, height: 780 })
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth
        )
      )
      await page.setViewportSize({ width: 1080, height: 840 })
    }
    await page.goto(base + "/docs/mcp", { waitUntil: "networkidle" })
    await page
      .getByText("https://spanui.com/mcp", { exact: true })
      .first()
      .waitFor()
    await copy("npx spanui@latest mcp")
    for (const fw of frameworkIds) {
      await page.goto(base + "/docs/components/" + fw + "/button")
      const install = page.locator(".component-install")
      const command = install.getByRole("tab", { name: "Command" })
      const manual = install.getByRole("tab", { name: "Manual" })
      const managers = install.getByRole("group", { name: "Package manager" })
      await install.locator('[role="tab"][aria-controls]').first().waitFor()
      for (const [label, runner] of [
        ["npm", "npx"],
        ["pnpm", "pnpm dlx"],
        ["yarn", "yarn dlx"],
        ["bun", "bunx"],
      ]) {
        await managers.getByText(label, { exact: true }).click()
        await checkAddCommands(runner + " spanui@latest add button", fw)
      }
      await command.press("ArrowRight")
      assert.equal(await manual.getAttribute("aria-selected"), "true")
      assert.equal(await managers.isVisible(), false)
      const filename = "button." + frameworks[fw].extension
      const label = fw === "html" ? "Copy HTML snippet" : "Copy " + filename
      await install.getByRole("button", { name: label, exact: true }).click()
      const expected = await (
        await fetch(base + "/standalone/" + fw + "-button.txt")
      ).text()
      assert.equal(await page.evaluate(() => window.lastCommand), expected)
      await page.setViewportSize({ width: 360, height: 780 })
      for (const tab of [manual, command]) {
        await tab.click()
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth
          )
        )
      }
      await page.setViewportSize({ width: 1080, height: 840 })
      await page.goto(base + "/docs/components/" + fw + "/tabs")
      await install.locator('[role="tab"][aria-controls]').first().waitFor()
      await checkAddCommands("bunx spanui@latest add tabs", fw)
      await managers.getByText("npm", { exact: true }).click()
    }
    console.log(
      "PASS CLI quick start, framework switching, mobile layout and command copies"
    )
  } finally {
    await page.close()
  }
}
