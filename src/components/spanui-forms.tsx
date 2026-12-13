import Link from "@/components/site-link"
import { apiPath, formLinks, formTopics, blocksPath } from "@spanui/navigation"
import { readFileFromRoot } from "@/lib/read-file"
import { DocsBaseSwitcher } from "./docs-base-switcher"
import { FormApi, FormFiles } from "./spanui-form-api"
import { StandaloneExample } from "./standalone-preview"
import type { BlockInfo } from "./spanui-block-viewer"

const lessons: Record<string, [string, string, string, string]> = {
  "": [
    "Forms",
    "Build a form with native HTML controls, inline errors and a local submit handler. React and Vue share the same validation rules through useForm.",
    "Try submitting an empty report. Focus moves to the first error. Enter a title and a description, then attach a PNG or JPEG up to 5 MB.",
    "Use Field to group the label, control and message. The helper connects validation to the form once and reads named values through FormData. Replace the local submit callback to save the report. Check file contents and size again on your server.",
  ],
  native: [
    "Native forms",
    "Collect named fields with FormData and use the browser's built-in validity checks.",
    "Enter an incomplete email and submit. Fix the address and watch the error clear. Reset returns the form to its initial state.",
    "The inputs use required, type, minLength and maxLength. After mounting, useForm suppresses browser tooltips and reads each control's validity and validationMessage. Remove the helper to use the browser's default submission and validation UI.",
  ],
  validation: [
    "Validation",
    "Validate a registration form without installing a form library. The browser checks required fields and a local TypeScript helper compares the passwords.",
    "Leave a field empty and tab out. Enter different passwords, then correct either one. Submit without accepting the terms to see the checkbox error.",
    "The rules option combines reusable validators with custom checks. Use matchesField to compare two values. Each edit also checks previously visited fields, so changing the password updates the confirmation.",
  ],
  state: [
    "Form state",
    "Keep the display name in framework state and preview edits as you type.",
    "Type a one-letter name, then add a second letter. The error clears immediately. Reset clears the preview and the form.",
    "Set initialValues once in useForm. The live preview reads form.values.displayName. A native reset restores the initial values and clears touched fields and errors.",
  ],
  dynamic: [
    "Dynamic fields",
    "Add, remove and validate a changing list of recipients.",
    "Add a second email and enter the same address twice. Submit, then remove a duplicate. Reset returns to one empty row.",
    "The useFieldArray helper adds and removes rows. Each address uses an indexed name such as emails.0. When a row moves, its errors and touched state move with it.",
  ],
  "multi-step": [
    "Multi-step forms",
    "Validate the current step and reveal fields based on earlier answers.",
    "Choose Business to require a company name. Continue to the team details, then use Back to edit the first step. Try a team size outside the range of 1 to 100.",
    "Disable future steps so they are excluded from validation and FormData. Hide the completed first step without disabling it so its values remain in the final submission. Reset clears the selection and returns to the first step.",
  ],
  server: [
    "Server validation",
    "Check availability asynchronously and display field errors returned by a service.",
    "Try the username alex and the email taken@example.com. Change a field while the request is pending to cancel it. The preview simulates a response locally.",
    "Replace checkAccount with your own request. Return a map of input names to messages, or use _form for a general error. The helper prevents duplicate submissions, cancels stale requests on edit or reset and restores the submit button.",
  ],
  integrations: [
    "Integrations",
    "Keep SpanUI controls and adapt validation to a schema or form library when you need one.",
    "Submit a five-digit ZIP code. The local adapter rejects 00000 even though it matches the HTML pattern.",
    "Replace validateAddress with your schema check and map each issue to its input name. If another library handles submission, remove the form.ref binding and let that library own the errors and submit handler.",
  ],
}

export async function loadForm({
  framework,
  topic,
}: {
  framework: string
  topic: (typeof formTopics)[number]
}) {
  const { slug, block } = topic
  const path = "/standalone/" + framework + "-block-" + block
  const [code, manifest, validator] = await Promise.all([
    readFileFromRoot("public" + path + ".txt"),
    readFileFromRoot("public/standalone/" + framework + "-blocks.json"),
    slug === "validation"
      ? readFileFromRoot("public/standalone/form-validation.txt")
      : null,
  ])
  const entry = (JSON.parse(manifest) as BlockInfo[]).find(
    (item) => item.name === block
  )!
  return { framework, slug, block, path, code, entry, validator }
}
export function FormGuide({
  framework,
  slug,
  block,
  path,
  code,
  entry,
  validator,
}: Awaited<ReturnType<typeof loadForm>>) {
  const vue = framework === "vue"
  const links = formLinks(framework)
  const index = formTopics.findIndex((item) => item.slug === slug)
  const [name, summary, exercise, details] = lessons[slug]
  const title = slug === "state" ? links[index].title : name
  return (
    <article className="mx-auto flex w-full max-w-2xl min-w-0 flex-col gap-5 px-4 py-8 lg:py-10">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <Link href={links[0].href} className="hover:text-foreground">
          Forms
        </Link>
        <Link
          href={blocksPath(framework, "forms") + "#" + block}
          className="hover:text-foreground"
        >
          View in Blocks ↗
        </Link>
      </div>
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="text-base text-muted-foreground">{summary}</p>
      </header>
      <DocsBaseSwitcher base={framework} component={slug} section="forms" />
      <nav aria-label="Form guides" className="flex flex-wrap gap-2 lg:hidden">
        {links.map((link) => (
          <Link
            className="rounded-md border px-2 py-1 text-xs aria-[current=page]:bg-muted"
            key={link.href}
            aria-current={link === links[index] ? "page" : undefined}
            href={link.href}
          >
            {link.title}
          </Link>
        ))}
      </nav>
      <div className="typeset min-w-0">
        <p>{exercise}</p>
        <StandaloneExample
          title={entry.title}
          src={path + ".html"}
          code={code}
          height={entry.height}
        />
        <h2>How it works</h2>
        <p>{details}</p>
        {slug === "native" && (
          <p>
            For checks that depend on another field, try{" "}
            <Link href={"/docs/forms/" + framework + "/validation"}>
              password confirmation and cross-field validation
            </Link>
            .
          </p>
        )}
        <p>
          See the {vue ? "composable" : "hook"} reference for{" "}
          <Link href={apiPath(framework, "use-form")}>useForm</Link> and{" "}
          <Link href={apiPath(framework, "use-field-array")}>
            useFieldArray
          </Link>
          . Explore{" "}
          <Link
            href={apiPath(
              framework,
              slug === "integrations"
                ? "schema-adapter"
                : slug === "native"
                  ? "create-form"
                  : slug === "state"
                    ? "form-persistence"
                    : "validators"
            )}
          >
            {slug === "integrations"
              ? "schema adapters"
              : slug === "native"
                ? "createForm"
                : slug === "state"
                  ? "persistForm"
                  : "validators"}
          </Link>
          .
        </p>
        {slug === "state" && (
          <p>
            {vue ? (
              <>
                Bind <code>v-model</code> to{" "}
                <code>form.values.displayName</code> and{" "}
                <code>form.values.bio</code>.
              </>
            ) : (
              <>
                The display name calls <code>form.setValue</code> in{" "}
                <code>onChange</code>. The bio uses a named, uncontrolled
                textarea.
              </>
            )}
          </p>
        )}
        {slug === "server" && (
          <>
            <h3>Connect an endpoint</h3>
            <p>
              Validate on the server before saving. This example expects a JSON
              error map on HTTP 422 and an empty success response.
            </p>
            <pre>
              <code>{`async function checkAccount(data: FormData, signal: AbortSignal) {
  const response = await fetch("/api/account", {
    method: "POST", body: data, signal
  })
  if (response.status === 422) return response.json()
  if (!response.ok) throw new Error("Request failed")
  return {}
}`}</code>
            </pre>
          </>
        )}
        {slug === "integrations" && (
          <>
            <h3>Optional libraries</h3>
            <p>
              {vue ? (
                <>
                  With{" "}
                  <a href="https://vee-validate.logaretm.com/v4/guide/composition-api/custom-inputs/">
                    VeeValidate
                  </a>
                  , bind a field value with <code>v-model</code> and show its
                  error message in Field.
                </>
              ) : (
                <>
                  With{" "}
                  <a href="https://react-hook-form.com/docs/usecontroller/controller">
                    React Hook Form
                  </a>
                  , register native inputs directly. For Select, pass the
                  Controller value to <code>value</code> and its change handler
                  to <code>onValueChange</code>.
                </>
              )}
            </p>
            <p>
              You can also connect{" "}
              <a href="https://tanstack.com/form/latest/docs/overview">
                TanStack Form
              </a>{" "}
              or <a href="https://formisch.dev/">Formisch</a>. The example runs
              without any of these packages.
            </p>
          </>
        )}
        {(!slug || slug === "validation") && (
          <>
            <h3>When to validate</h3>
            <p>
              Set <code>mode</code> in the example's form options. Choose{" "}
              <code>submit</code> to wait for submission, <code>blur</code> to
              check fields when focus leaves, or <code>input</code> to check
              each edit. All three check the whole form on submit.
            </p>
            <p>
              Use{" "}
              <Link href={"/docs/components/" + framework + "/field-label"}>
                FieldLabel
              </Link>{" "}
              for the field name and{" "}
              <Link
                href={"/docs/components/" + framework + "/field-description"}
              >
                FieldDescription
              </Link>{" "}
              for hints. Link the control to{" "}
              <Link href={"/docs/components/" + framework + "/field-error"}>
                FieldError
              </Link>{" "}
              with <code>aria-describedby</code>. The validator sets{" "}
              <code>aria-invalid</code> and fills the error when a check fails.
            </p>
            <p>
              Group related controls in a{" "}
              <Link href={"/docs/components/" + framework + "/field-set"}>
                FieldSet
              </Link>{" "}
              and put a{" "}
              <Link href={"/docs/components/" + framework + "/field-legend"}>
                FieldLegend
              </Link>{" "}
              first to give the group an accessible name.
            </p>
          </>
        )}
        {validator && <FormApi framework={framework} validator={validator} />}
        <h2>Use this form</h2>
        <p>
          Choose <strong>Copy standalone</strong> and save the file as{" "}
          <code>{vue ? "Example.vue" : "Example.tsx"}</code>. For shared
          components, open the arrow menu and choose{" "}
          <strong>Copy modular</strong>. The example ZIP includes its components
          and the following shared files.
        </p>
        <FormFiles
          framework={framework}
          files={entry.helpers ?? []}
          main={"block-" + block}
        />
        {!validator && (
          <p>
            <Link href={"/docs/forms/" + framework + "/validation#validator"}>
              Get useForm and the validation modules →
            </Link>
          </p>
        )}
        <p>
          Use <code>get_page</code> in MCP with the name <code>{block}</code>,
          framework <code>{framework}</code> and mode <code>standalone</code> or{" "}
          <code>full</code> for the modular files.
        </p>
        <div className="flex flex-wrap gap-2">
          {entry.parts.map((part) => (
            <Link
              key={part}
              className="rounded-md bg-muted px-2 py-1 font-mono text-xs"
              href={"/docs/components/" + framework + "/" + part}
            >
              {part}
            </Link>
          ))}
        </div>
      </div>
      <nav
        aria-label="Other form guides"
        className="mt-4 flex gap-2 border-t pt-5 text-sm font-medium"
      >
        {links[index - 1] && (
          <Link href={links[index - 1].href}>← {links[index - 1].title}</Link>
        )}
        {links[index + 1] && (
          <Link className="ml-auto" href={links[index + 1].href}>
            {links[index + 1].title} →
          </Link>
        )}
      </nav>
    </article>
  )
}
