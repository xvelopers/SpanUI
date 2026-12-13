import Link from "@/components/site-link"
import { readFileFromRoot } from "@/lib/read-file"
import {
  apiLinks,
  apiPath,
  formsPath,
  type ApiTopic,
} from "@spanui/navigation"
import { DocsBaseSwitcher } from "./docs-base-switcher"
import {
  ExportActions,
  StandaloneExample,
  CopySource,
} from "./standalone-preview"

type Reference = {
  description: string
  exercise: string
  guide: string
  signature: string
  usage: string
  entries: [string, string][]
}

const controller: [string, string][] = [
  [
    "initialValues?: T",
    "Starting values and reset defaults. Use dot names such as profile.email for nested controls.",
  ],
  [
    "mode?: 'submit' | 'blur' | 'input'",
    "Defaults to submit. Set debounceMs to delay checks after edits.",
  ],
  [
    "rules?: Record<string, Rule<T> | Rule<T>[]>",
    "Apply one or more rules per path. Return messages or resolve them asynchronously.",
  ],
  [
    "schema?: (values, signal) => Issues | void",
    "Validate several fields together. A promise is also accepted.",
  ],
  [
    "onSubmit?: (values, signal) => Issues | void",
    "Save validated values. Return field messages or a general _form message. Pass the signal to async requests.",
  ],
  [
    "submit?: (data, signal, element) => Issues | string | void",
    "Alternative for native FormData. Both submit callbacks can return promises. onSubmit takes priority.",
  ],
  [
    "ref(element) → void",
    "Attach a form to collect named controls and handle validation, submission and reset. Pass null to detach it.",
  ],
  [
    "values, getValue(name), setValue(name, value)",
    "Read the current values or change a field by path. Call touch(name) when a custom input loses focus.",
  ],
  [
    "isDirty, dirtyFields, touchedFields",
    "Track edits relative to the defaults and fields the user has visited.",
  ],
  [
    "validate(names?), validateField(name) → Promise<boolean>",
    "Check the entire form, a list of paths or one field. isValid reflects known errors and pending checks.",
  ],
  [
    "errors, errorMessages",
    "Read the first message per field or the full list. Use setError(name, message) and clearErrors(name?) for external errors.",
  ],
  [
    "handleSubmit(event?) → Promise<boolean>",
    "Run validation and submit if successful. The ref already handles native submit events.",
  ],
  [
    "isValidating, isSubmitting, status",
    "Read progress and the current feedback message.",
  ],
  [
    "reset(values?), resetField(name) → void",
    "Restore all defaults or one field. Pass new defaults to reset after saving.",
  ],
]
const docs: Record<ApiTopic["slug"], Reference> = {
  "use-form": {
    description:
      "Connect named inputs to validation, submission and reactive form state.",
    exercise:
      "Enter one letter in Display name, then add a second. Watch the preview and error update together. Reset restores the defaults.",
    guide: "state",
    signature:
      "useForm<T extends object>(options?: FormOptions<T>)\n  → FormController<T>",
    usage: `import { useForm } from "./use-form"

const form = useForm({
  initialValues: { displayName: "" },
  mode: "input",
  rules: {
    displayName: value =>
      String(value).trim().length < 2 ? "Enter at least two characters." : undefined
  },
  success: "Profile validated."
})`,
    entries: controller,
  },
  "use-field-array": {
    description:
      "Add, remove and reorder repeated fields while keeping errors and touched state with each row.",
    exercise:
      "Add a second email, enter the same address twice and submit. Remove either duplicate to see the remaining row update.",
    guide: "dynamic",
    signature:
      "useFieldArray<T extends object>(form: FormController<T>, name: string)\n  → { fields, append, insert, remove, update, move, swap }",
    usage: `import { useForm } from "./use-form"
import { useFieldArray } from "./field-array"

const form = useForm({ initialValues: { emails: [""] } })
const rows = useFieldArray(form, "emails")

function addRecipient() {
  rows.append("")
}`,
    entries: [
      [
        "form: FormController<T>",
        "The controller returned by useForm or createForm.",
      ],
      [
        "name: string",
        "Path to an array in initialValues. Bind inputs by index, for example emails.0 or addresses.0.city.",
      ],
      [
        "fields: unknown[]",
        "Current items. Read form.values.emails for the inferred item type.",
      ],
      [
        "append(item), insert(index, item) → void",
        "Add a row at the end or at a zero-based position.",
      ],
      ["update(index, item) → void", "Replace the value in an existing row."],
      ["remove(index) → void", "Remove one row and its messages."],
      [
        "move(from, to), swap(a, b) → void",
        "Move one row or exchange two rows. An invalid index throws RangeError.",
      ],
    ],
  },
  "create-form": {
    description:
      "Run the validation engine directly in browser JavaScript or connect it to another framework.",
    exercise:
      "Leave the email blank and move focus away. Try a valid address, then reset. The demo uses createForm directly.",
    guide: "native",
    signature:
      "createForm<T extends object>(options?: FormOptions<T>)\n  → FormController<T>",
    usage: `import { createForm } from "./form-validation.js"

const form = createForm({ mode: "blur", success: "Validated." })
form.ref(document.querySelector("form"))
const stop = form.subscribe(() => console.log(form.errors))

function unmount() {
  stop()
  form.dispose()
}`,
    entries: [
      ...controller,
      [
        "subscribe(listener) → () => void",
        "Listen for state changes. Call the returned function to unsubscribe.",
      ],
      [
        "getSnapshot() → number",
        "Read the current revision for a framework subscription.",
      ],
      [
        "dispose() → void",
        "Cancel pending work and remove form listeners on unmount.",
      ],
    ],
  },
  validators: {
    description:
      "Compose validation rules for strings, numbers, file uploads and related fields.",
    exercise:
      "Try a password with no digits, then enter a different confirmation. Correct the first password to recheck the second.",
    guide: "validation",
    signature:
      "Rule<T> = (value, values: T, signal: AbortSignal, name: string)\n  → string | readonly string[] | void | Promise<…>",
    usage: `import { required, minLength, pattern, matchesField } from "./validators"

const rules = {
  password: [required(), minLength(8), pattern(/[0-9]/, "Include a digit.")],
  confirm: matchesField("password", "Passwords must match.")
}`,
    entries: [
      [
        "required(message?) → Rule",
        "Reject blank strings, empty arrays, missing values and unchecked booleans. Pair it with other rules for mandatory fields.",
      ],
      [
        "email(message?), url(message?) → Rule",
        "Check an email address or an HTTP or HTTPS URL.",
      ],
      [
        "minLength(n, message?), maxLength(n, message?) → Rule",
        "Set a character or array length boundary.",
      ],
      [
        "min(n, message?), max(n, message?) → Rule",
        "Check a numeric boundary.",
      ],
      [
        "pattern(regex, message?) → Rule",
        "Test nonempty text against a regular expression.",
      ],
      [
        "matchesField(path, message?) → Rule",
        "Compare the value with another field using strict equality.",
      ],
      [
        "when(predicate, rule) → Rule",
        "Run a rule only when the predicate accepts the current values.",
      ],
      [
        "files(options) → Rule",
        "Check maxBytes per file, maxCount and allowed MIME types in types. Override size, count or type messages with messages.",
      ],
    ],
  },
  "schema-adapter": {
    description:
      "Translate validation issues from an existing schema into messages keyed by SpanUI field names.",
    exercise:
      "Enter SpanUI as the workspace name, then try another name. The demo uses a local schema so it runs without extra packages.",
    guide: "integrations",
    signature:
      "standardSchema(schema) → (values: object) => Promise<Issues>\nyupSchema(schema) → (values: object) => Promise<Issues>",
    usage: `import { standardSchema } from "./schema-adapter"
import { useForm } from "./use-form"
import { workspaceSchema } from "./workspace-schema"

const form = useForm({ schema: standardSchema(workspaceSchema) })`,
    entries: [
      [
        "standardSchema(schema)",
        "Accepts a schema with a ~standard.validate method, including compatible Zod and Valibot schemas. Supply your own schema in the usage snippet.",
      ],
      [
        "yupSchema(schema)",
        "Calls validate with abortEarly set to false and maps Yup ValidationError entries.",
      ],
      [
        "Promise<Issues>",
        "Each field path maps to a list of messages. Root issues use _form. When validation succeeds the map is empty. Schema transforms leave the original form values unchanged.",
      ],
    ],
  },
  "form-persistence": {
    description:
      "Save selected fields as a browser draft and restore them when the user returns.",
    exercise:
      "Type a sample note, wait a second, then reload this page. The example uses session storage. Reset the form to delete the draft.",
    guide: "state",
    signature:
      "persistForm<T>(form: FormController<T>, options)\n  → { save, restore, clear, dispose }",
    usage: `import { persistForm } from "./form-persistence"

// Run once after mounting a form with a note field.
const draft = persistForm(form, {
  key: "editor:note",
  fields: ["note"],
  storage: sessionStorage,
  delay: 400
})
draft.restore()
// Call draft.dispose() on unmount.`,
    entries: [
      ["form: FormController<T>", "A form created with useForm or createForm."],
      [
        "key: string, fields: (keyof T & string)[]",
        "Use a unique key per user and form. List only JSON-safe top-level fields. Exclude credentials, private data and files.",
      ],
      [
        "storage?, delay?: number",
        "Defaults to localStorage and 400 ms. Use sessionStorage to limit a draft to the current tab.",
      ],
      [
        "onError?: (error: unknown) => void",
        "Handle storage and serialization failures.",
      ],
      ["save() → void", "Save the selected fields immediately."],
      [
        "restore() → boolean",
        "Load a stored draft. Returns false if the draft is missing or cannot be read.",
      ],
      [
        "clear() → void",
        "Delete the draft and cancel a pending write. Call after a successful save.",
      ],
      [
        "dispose() → void",
        "Stop the subscription and pending timer. Call save first if you need to flush pending changes.",
      ],
    ],
  },
}

export async function loadModule({
  framework,
  topic,
}: {
  framework: "react" | "vue"
  topic: ReturnType<typeof apiLinks>[number]
}) {
  const modulePath = "/standalone/" + framework + "-module-" + topic.module
  const demo = "/standalone/" + framework + "-" + topic.example
  const code = await readFileFromRoot("public" + demo + ".txt")
  return { framework, topic, modulePath, demo, code }
}
export function ModuleGuide({
  framework,
  topic,
  modulePath,
  demo,
  code,
}: Awaited<ReturnType<typeof loadModule>>) {
  const info = docs[topic.slug]
  const links = apiLinks(framework)
  const utility = topic.section === "Utilities"
  const isHook = topic.slug === "use-form"
  return (
    <article className="mx-auto flex w-full max-w-2xl min-w-0 flex-col gap-5 px-4 py-8 lg:py-10">
      <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
        <span>{topic.section}</span>
        <Link
          href={formsPath(framework, info.guide)}
          className="hover:text-foreground"
        >
          Related form guide ↗
        </Link>
      </div>
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">{topic.title}</h1>
        <p className="text-base text-muted-foreground">{info.description}</p>
      </header>
      <DocsBaseSwitcher base={framework} component={topic.slug} section="api" />
      <nav aria-label="Form API" className="flex flex-wrap gap-2 lg:hidden">
        {links.map(({ href, title }) => (
          <Link
            className="rounded-md border px-2 py-1 text-xs aria-[current=page]:bg-muted"
            href={href}
            key={href}
            aria-current={href === topic.href ? "page" : undefined}
          >
            {title}
          </Link>
        ))}
      </nav>
      <div className="typeset min-w-0">
        <p>{info.exercise}</p>
        <StandaloneExample
          key={demo}
          title={topic.title}
          src={demo + ".html"}
          code={code}
          height={320}
        />
        <h2>Installation</h2>
        <p>
          Save the module as <code>{topic.module}.ts</code>. Copy standalone
          includes its local dependencies. For shared files, choose Copy modular
          or download the ZIP.
        </p>
        <div data-slot="module-actions">
          <ExportActions
            path={modulePath}
            downloadLabel={"Download " + topic.title + " module ZIP"}
          />
        </div>
        {utility && (
          <p>
            For plain JavaScript, download{" "}
            <a
              href={"/standalone/forms/single/" + topic.module + ".js"}
              download
            >
              {topic.module}.js
            </a>{" "}
            and import it in a module script.
          </p>
        )}
        <h2>Usage</h2>
        {isHook && (
          <p>
            {framework === "vue" ? (
              <>
                Call the composable in <code>&lt;script setup&gt;</code>. Attach{" "}
                <code>:ref="form.ref"</code> to the form. Use{" "}
                <code>v-model="form.values.displayName"</code> for a controlled
                input.
              </>
            ) : (
              <>
                Call the hook at the top level of a client component. Attach{" "}
                <code>{"ref={form.ref}"}</code> to the form. Use{" "}
                <code>form.setValue</code> for controlled inputs.
              </>
            )}
          </p>
        )}
        {topic.slug === "use-field-array" && (
          <p>
            First install{" "}
            <Link href={apiPath(framework, "use-form")}>useForm</Link>. Add{" "}
            <code>field-array.ts</code> alongside it. The example ZIP includes
            both modules.
          </p>
        )}
        {topic.slug === "schema-adapter" && (
          <p>
            Supply your own workspace schema and{" "}
            <Link href={apiPath(framework, "use-form")}>useForm</Link> for this
            snippet. The preview includes a working local schema.
          </p>
        )}
        {topic.slug === "validators" && (
          <p>
            Pass these rules to{" "}
            <Link href={apiPath(framework, "use-form")}>useForm</Link> or{" "}
            <Link href={apiPath(framework, "create-form")}>createForm</Link> in
            the rules option.
          </p>
        )}
        <pre>
          <code>{info.usage}</code>
        </pre>
        <div data-not-typeset>
          <CopySource source={info.usage} label="Copy usage" />
        </div>
        <h2>TypeScript API</h2>
        <pre>
          <code>{info.signature}</code>
        </pre>
        <dl className="divide-y" data-not-typeset>
          {info.entries.map(([term, text]) => (
            <div key={term} className="py-3">
              <dt className="font-mono text-[13px] leading-5 font-medium [overflow-wrap:anywhere]">
                {term}
              </dt>
              <dd className="mt-1 text-sm leading-6 text-muted-foreground">
                {text}
              </dd>
            </div>
          ))}
        </dl>
        <h2>Use with MCP</h2>
        <p>
          Call <Link href="/docs/mcp">get_form_module</Link> with these
          arguments to get the same standalone module.
        </p>
        <pre>
          <code>
            {JSON.stringify(
              { framework, name: topic.module, format: "standalone" },
              null,
              2
            )}
          </code>
        </pre>
      </div>
      <nav
        aria-label="Related API pages"
        className="flex flex-wrap gap-x-4 gap-y-2 border-t pt-5 text-sm font-medium"
      >
        {links
          .filter((item) => item.href !== topic.href)
          .map((item) => (
            <Link className="hover:underline" key={item.href} href={item.href}>
              {item.title}
            </Link>
          ))}
      </nav>
    </article>
  )
}
