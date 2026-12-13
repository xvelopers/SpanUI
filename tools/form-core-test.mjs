import assert from "node:assert/strict"
import { setTimeout as delay } from "node:timers/promises"
import { createForm } from "../public/standalone/forms/form-validation.js"
import { useFieldArray } from "../public/standalone/forms/field-array.js"
import {
  required,
  email,
  pattern,
  url,
  minLength,
  maxLength,
  min,
  max,
  when,
  matchesField,
  files,
} from "../public/standalone/forms/validators.js"
import {
  standardSchema,
  yupSchema,
} from "../public/standalone/forms/schema-adapter.js"
import { persistForm } from "../public/standalone/forms/form-persistence.js"

const initial = {
  profile: { email: "" },
  password: "123",
  confirm: "",
  company: "",
  business: true,
  addresses: [{ city: "Rome" }, { city: "Paris" }],
}
const form = createForm({
  initialValues: initial,
  rules: {
    "profile.email": [
      required("Falta el correo"),
      email(),
      minLength(5),
      maxLength(30),
    ],
    password: pattern(/\d/),
    confirm: matchesField("password"),
    company: when((values) => values.business, required()),
  },
})
let updates = 0
const stop = form.subscribe(() => updates++)
assert.equal(await form.validate(), false)
assert.equal(form.errors["profile.email"], "Falta el correo")
assert.ok(form.errors.confirm && form.errors.company)
form.setValue("profile.email", "x")
assert.equal(await form.validateField("profile.email"), false)
assert.equal(form.errorMessages["profile.email"].length, 2)
assert.equal(form.dirtyFields["profile.email"], true)
assert.equal(initial.profile.email, "")
form.setValue("profile.email", "alex@example.com")
form.setValue("confirm", "123")
form.setValue("business", false)
assert.ok(await form.validate())
form.setError("company", "server")
assert.ok(!form.isValid)
form.clearErrors("company")
assert.ok(form.isValid)
form.resetField("profile.email")
assert.equal(form.getValue("profile.email"), "")
assert.ok(!form.touchedFields["profile.email"])
assert.throws(() => form.setValue("x.__proto__.bad", 1))
assert.equal({}.bad, undefined)
form.reset()
assert.ok(!form.isDirty && updates > 0)
stop()
const rows = useFieldArray(form, "addresses")
form.setError("addresses[0].city", "already used")
rows.move(0, 1)
assert.equal(form.errors["addresses.1.city"], "already used")
rows.append({ city: "Bonn" })
rows.insert(1, { city: "Lyon" })
rows.swap(1, 3)
rows.update(1, { city: "Utrecht" })
rows.remove(0)
assert.deepEqual(
  rows.fields.map((a) => a.city),
  ["Utrecht", "Rome", "Lyon"]
)
assert.throws(() => rows.remove(10))
form.reset()
assert.deepEqual(rows.fields, initial.addresses)
const check = createForm({
  initialValues: {
    price: 1,
    site: "abc",
    image: [
      new File(["foo"], "a.txt", { type: "text/plain" }),
      new File(["ok"], "b.txt"),
    ],
  },
  rules: {
    price: [min(2), max(4)],
    site: url(),
    image: files({ maxCount: 1, maxBytes: 1, types: ["image/*"] }),
  },
})
assert.ok(!(await check.validate()))
assert.equal(check.errorMessages.image.length, 3)
assert.ok(check.errors.price && check.errors.site)
check.setValue("price", 3)
check.setValue("site", "https://example.com")
check.setValue("image", [new File(["x"], "x.jpg", { type: "image/jpeg" })])
assert.ok(await check.validate())

let calls = 0
const asyncForm = createForm({
  mode: "input",
  initialValues: { user: "" },
  debounceMs: 15,
  rules: {
    user: async (value, values, signal) => {
      calls++
      await delay(value === "taken" ? 60 : 1)
      if (value === "taken") return "taken"
    },
  },
  async onSubmit(values, signal) {
    await delay(20)
    return values.user === "server"
      ? { user: "already used", _form: "retry" }
      : {}
  },
})
asyncForm.setValue("user", "first")
asyncForm.setValue("user", "taken")
assert.ok(asyncForm.isValidating)
await delay(30)
assert.equal(calls, 1)
asyncForm.setValue("user", "available")
await delay(90)
assert.deepEqual(asyncForm.errors, {})
assert.equal(calls, 2)
asyncForm.setValue("user", "server")
const sending = asyncForm.handleSubmit()
assert.ok(asyncForm.isSubmitting)
assert.equal(await asyncForm.handleSubmit(), false)
await sending
assert.equal(asyncForm.errors.user, "already used")
assert.equal(asyncForm.status, "retry")
const stale = asyncForm.handleSubmit()
asyncForm.reset()
assert.ok(!(await stale))
assert.deepEqual(asyncForm.errors, {})
const schema = createForm({
  initialValues: { name: "" },
  schema: standardSchema({
    "~standard": {
      validate: () => ({
        issues: [{ path: ["items", 0, { key: "label" }], message: "Missing" }],
      }),
    },
  }),
})
assert.equal(await schema.validate(), false)
assert.equal(schema.errors["items.0.label"], "Missing")
const schemaOnly = createForm({
  initialValues: { name: "" },
  schema: (values) => (values.name ? {} : { name: "Required" }),
})
assert.equal(await schemaOnly.handleSubmit(), false)
assert.equal(schemaOnly.touchedFields.name, true)
schemaOnly.setValue("name", "Alex")
await delay(0)
assert.deepEqual(schemaOnly.errors, {})
const yup = yupSchema({
  async validate() {
    throw Object.assign(new Error("bad"), {
      name: "ValidationError",
      inner: [{ path: "name", message: "Missing" }],
    })
  },
})
assert.deepEqual((await yup({})).name, ["Missing"])
const storage = new Map()
const draft = persistForm(form, {
  key: "draft",
  fields: ["company"],
  delay: 5,
  storage: {
    getItem: (k) => storage.get(k),
    setItem: (k, v) => storage.set(k, v),
    removeItem: (k) => storage.delete(k),
  },
})
form.setValue("company", "Example")
await delay(15)
assert.deepEqual(JSON.parse(storage.get("draft")), { company: "Example" })
form.setValue("company", "X")
assert.ok(draft.restore())
assert.equal(form.values.company, "Example")
form.reset()
assert.equal(storage.has("draft"), false)
draft.dispose()
console.log(
  "PASS core state, nested paths, field arrays, rules, files, schemas, stale validation, submission and drafts"
)
