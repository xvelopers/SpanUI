import { type Issues } from "./form-validation"
type SchemaIssue = {
  message: string
  path?: ReadonlyArray<PropertyKey | { key: PropertyKey }>
}
type StandardValidator = {
  "~standard": {
    validate: (
      value: unknown
    ) =>
      | { issues?: readonly SchemaIssue[] }
      | PromiseLike<{ issues?: readonly SchemaIssue[] }>
  }
}
function standardSchema(schema: StandardValidator) {
  return async (values: object): Promise<Issues> => {
    const result = await schema["~standard"].validate(values)
    const problems: Record<string, string[]> = Object.create(null)
    for (const issue of result.issues ?? []) {
      const path =
        issue.path
          ?.map((p) => String(typeof p === "object" ? p.key : p))
          .join(".") || "_form"
      ;(problems[path] ??= []).push(issue.message)
    }
    return problems
  }
}
function yupSchema(schema: {
  validate: (
    values: unknown,
    options: { abortEarly: boolean }
  ) => Promise<unknown>
}) {
  return async (values: object): Promise<Issues> => {
    try {
      await schema.validate(values, { abortEarly: false })
      return {}
    } catch (cause) {
      if (!(cause instanceof Error) || cause.name !== "ValidationError")
        throw cause
      type Problem = { message: string; path?: string }
      const error = cause as Problem & { inner?: Problem[] }
      const problems: Record<string, string[]> = Object.create(null)
      for (const issue of error.inner?.length ? error.inner : [error]) {
        ;(problems[issue.path || "_form"] ??= []).push(issue.message)
      }
      return problems
    }
  }
}
export { standardSchema, yupSchema }
