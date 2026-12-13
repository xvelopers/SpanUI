import assert from "node:assert/strict"
import { frameworkIds, frameworks } from "../components/frameworks.ts"

export async function checkCliDocs(browser, base) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 840 } })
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
      await page.waitForLoadState("networkidle")
      await button.waitFor()
      await page.evaluate(() => {
        window.lastCommand = null
      })
      await button.click()
      await page.waitForFunction((text) => window.lastCommand === text, command)
    }
    const init = "npx spanui@latest init"
    for (const route of ["/", "/docs", "/docs/installation"]) {
      await page.goto(base + route)
      if (route === "/") {
        assert.equal(await page.locator(".hero > .cli-command + h1").count(), 1)
        assert.equal(await page.locator(".hero .cli-command").count(), 1)
        await page.waitForLoadState("networkidle")
        await page.setViewportSize({ width: 360, height: 800 })
        await page.locator(".hero .cli-command").click()
        await page.waitForFunction((text) => window.lastCommand === text, init)
        await page.setViewportSize({ width: 1080, height: 840 })
      } else {
        await copy(init)
      }
      if (route === "/docs") {
        await copy("npx spanui@latest add button --framework react")
      }
    }
    for (const fw of frameworkIds) {
      const { label, extension } = frameworks[fw]
      const command = "npx spanui@latest add button --framework " + fw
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
      await copy(command)
      const guide = page.locator(".guide-article")
      const text = await guide.innerText()
      assert.ok(
        text.includes(
          (fw === "html" ? "ui/" : "src/components/ui/") + "button." + extension
        )
      )
      for (const other of frameworkIds.filter((id) => id !== fw)) {
        assert.ok(!text.includes("button." + frameworks[other].extension))
      }
      await page.setViewportSize({ width: 320, height: 780 })
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth
        )
      )
      await page.setViewportSize({ width: 1080, height: 840 })
    }
    await page.goto(base + "/docs/mcp")
    await copy("npx spanui@latest mcp")
    for (const fw of frameworkIds) {
      await page.goto(base + "/docs/components/" + fw + "/button")
      await copy("npx spanui@latest add button --framework " + fw)
    }
    console.log(
      "PASS CLI quick start, framework switching, mobile layout and command copies"
    )
  } finally {
    await page.close()
  }
}
