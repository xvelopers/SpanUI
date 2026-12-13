import { helperPath } from "@spanui/form-files"
import { CopySource } from "./standalone-preview"

export function FormFiles({
  framework,
  files,
  main,
}: {
  framework: string
  files: string[]
  main?: string
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {files.map((file) => (
        <a
          key={file}
          className="rounded-md border px-2 py-1 font-mono text-xs"
          href={helperPath(framework, file, main)}
          download={file}
        >
          {file}
        </a>
      ))}
    </div>
  )
}

function starter(vue: boolean) {
  const imports = `import { useForm } from "./use-form"
import { required, email } from "./validators"`
  const setup = `const form = useForm({
  initialValues: { email: "" },
  mode: "blur",
  rules: { email: [required(), email()] },
  onSubmit(values) {
    if (values.email === "taken@example.com") {
      return { email: "That address is in use." }
    }
  },
  success: "Address validated locally."
})`
  const markup = `<form ${vue ? ':ref="form.ref"' : "ref={form.ref}"}>
  <label>Email
    <input name="email" type="email"
      aria-describedby="email-error" />
  </label>
  <span id="email-error" role="alert">
    ${vue ? "{{ form.errors.email }}" : "{form.errors.email}"}
  </span>
  <button type="submit">Continue</button>
  <output role="status"></output>
</form>`
  const indent = (s: string, n = 2) =>
    s
      .split("\n")
      .map((line) => " ".repeat(n) + line)
      .join("\n")
  return vue
    ? `<script setup lang="ts">
${imports}

${setup}
</script>

<template>
${indent(markup)}
</template>`
    : `"use client"

${imports}

export default function Signup() {
${indent(setup)}
  return (
${indent(markup, 4)}
  )
}`
}

export function FormApi({
  framework,
  validator,
}: {
  framework: string
  validator: string
}) {
  const vue = framework === "vue"
  const example = starter(vue)
  return (
    <>
      <h2 id="validator" className="scroll-mt-24">
        Reuse validation with useForm
      </h2>
      <p>
        The {vue ? "Vue composable" : "React hook"} connects your form to the
        same <code>createForm</code> engine used in both frameworks. Download
        the modules once, then put this example next to them. It runs locally
        with native controls.
      </p>
      <div data-not-typeset className="flex flex-wrap items-center gap-3">
        <a
          href={"/standalone/" + framework + "-forms.zip"}
          download
          className="inline-flex h-9 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground"
        >
          Download {vue ? "Vue" : "React"} forms ZIP
        </a>
        <CopySource source={example} label="Copy starter" />
      </div>
      <pre>
        <code>{example}</code>
      </pre>
      <p>
        Attach <code>form.ref</code> once. It listens for input, blur, reset and
        submit on named controls. In a SpanUI Field, the helper fills FieldError
        automatically. For other markup, render <code>form.errors.email</code>{" "}
        as shown above.
      </p>
      <h3>State and submission</h3>
      <ul>
        <li>
          Read <code>form.values</code>, <code>isDirty</code>,{" "}
          <code>dirtyFields</code> and <code>touchedFields</code>. For
          controlled inputs,{" "}
          {vue ? (
            <>
              use <code>v-model="form.values.email"</code>
            </>
          ) : (
            <>
              pass <code>form.values.email</code> and call{" "}
              <code>form.setValue("email", value)</code> on change
            </>
          )}
          . Call <code>form.touch("email")</code> when a custom control loses
          focus.
        </li>
        <li>
          Use <code>await form.validate()</code> for a complete check,{" "}
          <code>validateField("email")</code> for one field or{" "}
          <code>validate(["email", "name"])</code> for a step.{" "}
          <code>isValid</code> reflects known errors and pending checks.
          Untouched fields may still fail.
        </li>
        <li>
          Read the first message in <code>errors</code> or all messages in{" "}
          <code>errorMessages</code>. Set an error with{" "}
          <code>setError("email", message)</code> and clear it with{" "}
          <code>clearErrors("email")</code>. Use{" "}
          <code>resetField("email")</code> or <code>reset()</code> to restore
          defaults.
        </li>
        <li>
          Use <code>onSubmit(values, signal)</code> for structured data or{" "}
          <code>submit(data, signal, element)</code> for native FormData.
          Validate on your server and return issues by field name. Use{" "}
          <code>_form</code> for a general error. Read <code>isValidating</code>
          , <code>isSubmitting</code> and <code>status</code> for progress.
        </li>
      </ul>
      <h3>Optional modules</h3>
      <p>
        Start with use-form.ts and form-validation.ts. The starter also uses
        validators.ts. Choose the other files as needed.
      </p>
      <FormFiles
        framework={framework}
        files={[
          "use-form.ts",
          "form-validation.ts",
          "validators.ts",
          "field-array.ts",
          "schema-adapter.ts",
          "form-persistence.ts",
        ]}
      />
      <details className="mt-4 border-b py-3">
        <summary className="cursor-pointer font-medium">
          Rules, files and async checks
        </summary>
        <p>
          Each rule receives the field value, all values, an AbortSignal and the
          field name. Return a message, several messages or nothing. Pass the
          signal to fetch so an edit or reset cancels the previous request.
          Customize built-in text with <code>messages</code>.
        </p>
        <pre>
          <code>{`import { when, required, matchesField, files } from "./validators"

const form = useForm({
  initialValues: { business: false, company: "", password: "", confirm: "" },
  mode: "input",
  debounceMs: 250,
  rules: {
    company: when((values: { business: boolean }) => values.business, required()),
    confirm: matchesField("password"),
    photo: files({ maxBytes: 5000000, types: ["image/*"] }),
    async username(value, values, signal) {
      if (!value) return
      const query = encodeURIComponent(String(value))
      const res = await fetch("/api/check?name=" + query, { signal })
      if (!res.ok) throw new Error("Check failed")
      if (!(await res.json()).available) return "Name taken."
    }
  }
})`}</code>
        </pre>
      </details>
      <details className="border-b py-3">
        <summary className="cursor-pointer font-medium">
          Nested fields and repeatable rows
        </summary>
        <p>
          Name controls <code>addresses.0.city</code> or{" "}
          <code>addresses[0].city</code>. Errors use dot paths. Use append,
          insert, remove, update, move or swap to change the rows.
        </p>
        <pre>
          <code>{`import { useFieldArray } from "./field-array"

const form = useForm({ initialValues: { addresses: [{ city: "" }] } })
const rows = useFieldArray(form, "addresses")
function addAddress() {
  rows.append({ city: "" })
}`}</code>
        </pre>
      </details>
      <details className="border-b py-3">
        <summary className="cursor-pointer font-medium">
          Schema validation
        </summary>
        <p>
          Pass a function to <code>schema</code> that returns issues keyed by
          field name. If your project already uses a Standard Schema validator
          such as a compatible Zod or Valibot version, use{" "}
          <code>standardSchema</code>. For Yup, use <code>yupSchema</code>.
          These adapters map errors and preserve your original input values.
        </p>
        <pre>
          <code>{`import { standardSchema } from "./schema-adapter"
import { profileSchema } from "./profile-schema"

const form = useForm({ schema: standardSchema(profileSchema) })`}</code>
        </pre>
      </details>
      <details className="border-b py-3">
        <summary className="cursor-pointer font-medium">
          Save a local draft
        </summary>
        <p>
          Opt in with a storage key and a list of safe top-level fields. Use a
          separate key per user. Keep secrets and files out of drafts. Call{" "}
          <code>draft.clear()</code> after saving successfully.
        </p>
        <pre>
          <code>{`import { persistForm } from "./form-persistence"
${vue ? 'import { onMounted, onUnmounted } from "vue"' : 'import { useEffect } from "react"'}

const form = useForm({ initialValues: { bio: "" } })
${vue ? "let draft: ReturnType<typeof persistForm> | undefined\nonMounted(() => {\n  draft" : "useEffect(() => {\n  const draft"} = persistForm(form, { key: "profile-bio", fields: ["bio"] })
  draft.restore()
${vue ? "})\nonUnmounted(() => draft?.dispose())" : "  return () => draft.dispose()\n}, [form])"}`}</code>
        </pre>
      </details>
      <h3>Plain JavaScript and other frameworks</h3>
      <p>
        Import{" "}
        <a href="/standalone/forms/form-validation.js" download>
          form-validation.js
        </a>{" "}
        in a module script. Attach a native form or call <code>setValue</code>{" "}
        and <code>handleSubmit()</code> directly. For a new framework, subscribe
        to changes and clean up on unmount.
      </p>
      <pre>
        <code>{`import { createForm } from "./form-validation.js"

const form = createForm({ mode: "blur", success: "Validated." })
form.ref(document.querySelector("form"))
const stop = form.subscribe(() => console.log(form.errors))

function unmount() {
  stop()
  form.dispose()
}`}</code>
      </pre>
      <div data-not-typeset>
        <CopySource source={validator} label="Copy TypeScript core" />
      </div>
    </>
  )
}
