import { adapterIds } from "../components/frameworks.ts"
import assert from "node:assert/strict"
import { chromium, firefox, webkit } from "playwright-core"

import { useStandaloneScripts } from "./block-exports-test.mjs"

const base = process.env.PREVIEW_URL || "http://127.0.0.1:4000"
const target = process.env.BROWSER || "chrome"
const mobile = process.argv.includes("--mobile")
const browser =
  target === "chrome"
    ? await chromium.launch({ channel: "chrome" })
    : await { firefox, webkit }[target].launch()
const page = await browser.newPage({
  viewport: { width: mobile ? 390 : 1100, height: 840 },
  hasTouch: mobile,
  isMobile: mobile,
})
page.setDefaultTimeout(7500)
await useStandaloneScripts(page)
const errors = []
page.on("pageerror", (e) => errors.push(e.message))
console.log(target, browser.version(), mobile ? "mobile emulation" : "desktop")
async function visit(path) {
  const res = await page.goto(base + path, { timeout: 30000 })
  assert.equal(res.status(), 200, path)
}
async function focused(locator) {
  await locator.evaluate((el) => {
    if (document.activeElement !== el)
      throw Error(
        "Focus went to " + document.activeElement?.outerHTML.slice(0, 120)
      )
  })
}
async function audit(name) {
  if (!process.env.AXE_PATH) return
  await page.addScriptTag({ path: process.env.AXE_PATH })
  const results = await page.evaluate(async () => {
    const { violations } = await window.axe.run(document, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
      },
    })
    return violations.map((v) => [
      v.id,
      v.nodes.length,
      v.nodes[0].target,
      v.nodes[0].failureSummary,
    ])
  })
  console.log("axe", name, JSON.stringify(results))
  if (results.length) errors.push([name, results])
}
try {
  for (const fw of adapterIds) {
    for (const test of [
      "dialog",
      "select",
      "dropdown-menu",
      "block-form-contact",
      "palette",
    ]) {
      try {
        await page.emulateMedia({
          reducedMotion: "reduce",
          colorScheme: "light",
        })
        if (test === "palette") {
          await visit("/standalone/" + fw + "?q=button&color=violet")
          const button = page
            .frameLocator('iframe[title="' + fw + ' button preview"]')
            .locator(".ui-button")
            .first()
          await button.waitFor()
          await page.waitForFunction(() =>
            document
              .querySelector("iframe")
              ?.contentDocument?.querySelector("#preview-theme")
          )
          await button.evaluate((el) => {
            if (
              !getComputedStyle(el)
                .getPropertyValue("--primary")
                .includes("#7c3aed")
            )
              throw Error("Missing violet palette")
          })
          await page
            .getByRole("button", { name: "Neutral", exact: true })
            .click()
          await page.waitForFunction(
            () =>
              !document
                .querySelector("iframe")
                ?.contentDocument?.querySelector("#preview-theme")
          )
          await audit(fw + " gallery")
        } else {
          await visit("/standalone/" + fw + "-" + test + ".html")
          if (test === "dialog") {
            const trigger = page.getByRole("button", { name: "Open Dialog" })
            if (mobile) await trigger.tap()
            else await trigger.press("Enter")
            const dialog = page.getByRole("dialog", { name: "Edit profile" })
            await dialog.waitFor()
            assert.equal(
              await dialog.evaluate(
                (el) => getComputedStyle(el).transitionDuration
              ),
              "0s"
            )
            await page.getByRole("textbox", { name: "Username" }).waitFor()
            await audit(fw + " dialog")
            await page.keyboard.press("Escape")
            await dialog.waitFor({ state: "hidden" })
            await focused(trigger)
          }
          if (test === "select") {
            const field = page.getByRole("combobox", { name: "Fruit" })
            if (mobile) await field.tap()
            else await field.press("ArrowDown")
            await page.getByRole("listbox", { name: "Fruits" }).waitFor()
            if (mobile)
              await page.getByRole("option", { name: "Pineapple" }).tap()
            else {
              await page.keyboard.press("End")
              await page.keyboard.press("Enter")
            }
            assert.equal((await field.innerText()).trim(), "Pineapple")
            await focused(field)
            await page.emulateMedia({ colorScheme: "dark" })
            await page.waitForFunction(() =>
              document.documentElement.classList.contains("dark")
            )
            assert.equal(
              await field.evaluate((el) => getComputedStyle(el).colorScheme),
              "dark"
            )
            await audit(fw + " dark select")
          }
          if (test === "dropdown-menu") {
            const trigger = page.getByRole("button", { name: "Open" })
            await trigger.press("ArrowDown")
            const sub = page.getByRole("menuitem", { name: /Invite users/ })
            await sub.waitFor()
            for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowDown")
            await focused(sub)
            await page.keyboard.press("ArrowRight")
            const child = page.getByRole("menuitem", { name: "Email" })
            await child.waitFor()
            await focused(child)
            await audit(fw + " nested menu")
            await page.keyboard.press("Escape")
            await focused(sub)
            await page.keyboard.press("Escape")
            await page
              .locator('[role="menu"]:popover-open')
              .waitFor({ state: "detached" })
            await focused(trigger)
          }
          if (test === "block-form-contact") {
            const send = page.getByRole("button", { name: "Send message" })
            await send.press("Enter")
            const field = page.locator('[name="name"]')
            await page.locator('[name="name"][aria-invalid=true]').waitFor()
            await focused(field)
            const message = await field.evaluate(
              (el) =>
                document.getElementById(el.getAttribute("aria-describedby"))
                  ?.textContent
            )
            assert.ok(message)
            assert.equal(
              await field.evaluate((el) => {
                const error = document.getElementById(
                  el.getAttribute("aria-describedby")
                )
                return (
                  error?.getAttribute("role") === "alert" &&
                  error.getAttribute("aria-atomic") === "true"
                )
              }),
              true
            )
            if (target === "chrome") {
              const session = await page.context().newCDPSession(page)
              const { nodes } = await session.send(
                "Accessibility.getFullAXTree"
              )
              await session.detach()
              assert.ok(
                nodes.some(
                  (n) =>
                    n.role.value === "textbox" &&
                    n.description?.value === message
                )
              )
              assert.ok(
                nodes.some(
                  (n) =>
                    n.role.value === "alert" &&
                    n.properties.some(
                      (p) => p.name === "live" && p.value.value === "assertive"
                    )
                )
              )
            }
            await audit(fw + " invalid contact form")
            await field.fill("Alex Morgan")
            await page.locator('[name="email"]').fill("alex@example.org")
            await page
              .locator('[name="message"]')
              .fill("Checking the contact form.")
            await send.press("Enter")
            await page
              .getByText("Message validated locally.", { exact: true })
              .waitFor()
          }
        }
        console.log("PASS", fw, test)
      } catch (e) {
        errors.push([fw, test, e.message.slice(0, 320)])
      }
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await page.close()
  await browser.close()
}
