import assert from "node:assert/strict"
import { chromium } from "playwright-core"
import {
  checkExports,
  mockClipboard,
  useStandaloneScripts,
} from "./block-exports-test.mjs"

const guides = {
  "bug-report": "",
  contact: "native",
  registration: "validation",
  profile: "state",
  invites: "dynamic",
  onboarding: "multi-step",
  account: "server",
  checkout: "integrations",
}
const base = process.env.PREVIEW_URL || "http://127.0.0.1:4000"
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
})
const page = await browser.newPage({ viewport: { width: 360, height: 800 } })
await mockClipboard(page)
await useStandaloneScripts(page)
page.setDefaultTimeout(5000)
const errors = []
page.on("pageerror", (error) => errors.push(error.message))
const fill = (name, value) => page.locator('[name="' + name + '"]').fill(value)
const click = (name) => page.getByRole("button", { name, exact: true }).click()
const submit = () => page.locator('[type="submit"]').click()
const reset = () => click("Reset")
const expectError = async (name, pattern) => {
  const control = page.locator('[name="' + name + '"]')
  const field = control.locator('xpath=ancestor::*[@data-slot="field"]')
  const issue = field.getByRole("alert")
  await issue.filter({ hasText: pattern }).waitFor()
  const id = await issue.getAttribute("id")
  assert.ok(
    (
      await field
        .locator("[aria-invalid=true]")
        .first()
        .getAttribute("aria-describedby")
    ).includes(id)
  )
}
const pick = async (name) => {
  await page.getByRole("combobox").click()
  await page.getByRole("option", { name, exact: true }).click()
}
async function run(id, framework) {
  const key = framework + "-block-form-" + id
  if (!process.argv.includes("--standalone")) {
    await page.goto(
      base + "/docs/forms/" + framework + (guides[id] ? "/" + guides[id] : ""),
      { timeout: 45000 }
    )
    const section = page.locator('[data-slot="standalone-example"]')
    await checkExports(section, key)
    if (id === "invites" || id === "onboarding") {
      const icons = page.locator('article a[download="icons.ts"]')
      const href = await icons.getAttribute("href")
      assert.equal(href, "/standalone/" + key + "-icons.txt")
      const source = await fetch(base + href)
      assert.equal(source.status, 200)
      assert.match(await source.text(), /export /)
    }
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      )
    )
  }
  await page.goto(base + "/standalone/" + key + ".html")
  await page.waitForFunction(() => document.querySelector("form")?.noValidate)
  await submit()
  assert.ok((await page.locator("[aria-invalid=true]").count()) > 0)
  assert.ok(
    await page
      .locator("[aria-invalid=true]")
      .first()
      .evaluate((el) => el === document.activeElement)
  )
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth
    )
  )
  await reset()
  assert.equal(await page.locator("[aria-invalid=true]").count(), 0)
  switch (id) {
    case "bug-report": {
      await fill("title", "Broken menu")
      await fill("description", "This menu never opens.")
      const file = page.locator("input[type=file]")
      await file.setInputFiles({
        name: "notes.txt",
        mimeType: "text/plain",
        buffer: Buffer.from("x"),
      })
      await submit()
      await expectError("screenshot", /PNG/)
      await file.setInputFiles({
        name: "large.png",
        mimeType: "image/png",
        buffer: Buffer.alloc(5 * 1024 * 1024 + 1),
      })
      await expectError("screenshot", /5 MB/)
      await file.setInputFiles({
        name: "picture.png",
        mimeType: "image/png",
        buffer: Buffer.from("png"),
      })
      break
    }
    case "contact":
      await fill("name", "Test Person")
      await fill("email", "invalid")
      await fill("message", "Hello, this is a message.")
      assert.equal(await page.locator("[aria-invalid=true]").count(), 0)
      await submit()
      await expectError("email", /valid email/)
      await fill("email", "hello@example.com")
      break
    case "registration":
      await fill("email", "test@example.com")
      await fill("password", "abc")
      await fill("confirm", "abcdefg1")
      await expectError("password", /8/)
      await fill("password", "abcdefg2")
      await expectError("confirm", /match/)
      await fill("password", "abcdefg1")
      assert.equal(await page.locator("[aria-invalid=true]").count(), 0)
      await submit()
      await expectError("terms", /Accept/)
      await page.getByRole("checkbox").check()
      break
    case "profile":
      await fill("displayName", "A")
      await expectError("displayName", /2/)
      await fill("displayName", "Alex")
      await page.getByText("Preview · Alex").waitFor()
      await reset()
      await page.getByText("Preview · Anonymous").waitFor()
      await fill("displayName", "Alex")
      break
    case "invites":
      await fill("emails.0", "alex@example.com")
      await click("Add email")
      await fill("emails.1", "alex@example.com")
      await submit()
      await expectError("emails.1", /already/)
      await click("Remove email 2")
      await page.locator("[aria-invalid=true]").waitFor({ state: "detached" })
      break
    case "onboarding": {
      await page
        .getByRole("group", { name: "Account details", exact: true })
        .waitFor()
      assert.equal(
        await page.locator("form").evaluate((f) => f.checkValidity()),
        false
      )
      assert.equal(
        await page.locator("select").evaluate((e) => e.validity.valueMissing),
        true
      )
      await fill("name", "Alex Morgan")
      await pick("Business")
      assert.equal(
        await page.locator("select").evaluate((e) => e.validity.valid),
        true
      )
      await submit()
      await expectError("company", /complete/)
      await pick("Personal")
      assert.ok(await page.locator("[name=company]").isDisabled())
      await submit()
      await page
        .getByRole("group", { name: "Team details", exact: true })
        .waitFor()
      await fill("site", "oops")
      await fill("seats", "101")
      await submit()
      await expectError("site", /URL/)
      await expectError("seats", /100/)
      await click("Back")
      assert.equal(await page.getByRole("combobox").innerText(), "Personal")
      await reset()
      assert.equal(
        await page.getByRole("combobox").innerText(),
        "Select a type"
      )
      assert.equal(
        await page.locator("form").evaluate((f) => new FormData(f).get("type")),
        ""
      )
      await fill("name", "Alex Morgan")
      await pick("Business")
      await fill("company", "Acme")
      await submit()
      await fill("site", "https://example.com")
      await fill("seats", "3")
      assert.equal(
        await page.locator("form").evaluate((f) => new FormData(f).get("type")),
        "business"
      )
      break
    }
    case "account":
      await fill("username", "alex")
      await fill("email", "taken@example.com")
      await submit()
      assert.ok(await page.locator('[type="submit"]').isDisabled())
      await expectError("username", /taken/)
      await expectError("email", /registered/)
      await submit()
      await fill("username", "admin")
      await expectError("username", /reserved/)
      await fill("email", "test@example.com")
      await fill("username", "new_user")
      await submit()
      await reset()
      await page.waitForTimeout(600)
      assert.equal(await page.locator("output").innerText(), "")
      await fill("username", "new_user")
      await fill("email", "test@example.com")
      break
    case "checkout":
      await fill("name", "Test Person")
      await fill("street", "123 Street")
      await fill("city", "New York")
      await fill("postal", "123")
      await submit()
      await expectError("postal", /five/)
      await fill("postal", "00000")
      await submit()
      await expectError("postal", /deliverable/)
      await fill("postal", "12345")
  }
  await submit()
  await page
    .locator("output")
    .filter({ hasText: /validated|Available/ })
    .waitFor()
  await reset()
  assert.equal(await page.locator("output").innerText(), "")
  assert.deepEqual(errors, [])
  console.log("PASS", key)
}
async function checkBrowserModules() {
  await page.goto(base + "/standalone/react-block-form-contact.html")
  const result = await page.evaluate(async () => {
    const { createForm } = await import("/standalone/forms/form-validation.js")
    const { required } = await import("/standalone/forms/validators.js")
    const element = document.createElement("form")
    element.innerHTML = `
      <input name="user.name" required minlength="2">
      <input name="quantity" type="number" value="2">
      <input name="news" type="checkbox">
      <input name="days" type="checkbox" value="mon" checked>
      <input name="days" type="checkbox" value="tue" checked disabled>
      <input name="plan" type="radio" value="team" checked>
      <input name="plan" type="radio" value="solo">
      <select name="regions" multiple>
        <option value="EU" selected>Europe</option>
        <option value="NA">North America</option>
      </select>
      <button type="submit">Save</button>
      <output role="status"></output>`
    document.body.appendChild(element)
    const form = createForm({
      initialValues: { user: { name: "" } },
      messages: { required: "Name required." },
      rules: { plan: required() },
      success: "Saved.",
    })
    form.ref(element)
    const first = await form.validate()
    const requiredError = form.errors["user.name"]
    form.setValue("user.name", "X")
    const tooShort = !(await form.validateField("user.name"))
    form.setValue("user.name", "Alex")
    form.setValue("plan", "solo")
    form.setValue("regions", ["EU", "NA"])
    element.querySelector("[name=news]").click()
    const ok = await form.handleSubmit()
    const saved = element.querySelector("output").textContent
    const values = form.values
    element.reset()
    await Promise.resolve()
    const reset =
      !form.isDirty &&
      !element.querySelector("[name=news]").checked &&
      form.values.plan === "team"
    form.dispose()
    const clean =
      !element.noValidate && !element.querySelector("button").disabled
    element.remove()
    return { first, requiredError, tooShort, ok, saved, values, reset, clean }
  })
  assert.deepEqual(result, {
    first: false,
    requiredError: "Name required.",
    tooShort: true,
    ok: true,
    saved: "Saved.",
    values: {
      user: { name: "Alex" },
      quantity: 2,
      news: true,
      days: ["mon"],
      plan: "solo",
      regions: ["EU", "NA"],
    },
    reset: true,
    clean: true,
  })
  console.log(
    "PASS browser JavaScript modules, native controls, constraints, reset and disposal"
  )
}
try {
  if (!process.argv.includes("--standalone")) await checkBrowserModules()
  for (const framework of ["react", "vue"]) {
    await page.emulateMedia({
      colorScheme: framework === "vue" ? "dark" : "light",
    })
    for (const id of Object.keys(guides)) await run(id, framework)
  }
} finally {
  await browser.close()
}
