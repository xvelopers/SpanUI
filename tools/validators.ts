import { readPath, type Rule } from "./form-validation"
function blank(value: unknown) {
  return (
    value == null ||
    (typeof value === "string" && !value.trim()) ||
    (Array.isArray(value) && value.length === 0)
  )
}
function required(message = "Please complete this field."): Rule {
  return (value) => (blank(value) || value === false ? message : undefined)
}
function email(message = "Enter a valid email address."): Rule {
  return (value) =>
    !blank(value) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))
      ? message
      : undefined
}
function url(message = "Enter a valid URL."): Rule {
  return (value) => {
    if (blank(value)) return
    try {
      const parsed = new URL(String(value))
      if (parsed.protocol === "https:" || parsed.protocol === "http:") return
    } catch {}
    return message
  }
}
function pattern(regex: RegExp, message = "Invalid format."): Rule {
  return (value) =>
    !blank(value) && !new RegExp(regex.source, regex.flags).test(String(value))
      ? message
      : undefined
}
function minLength(
  count: number,
  message = "Use at least " + count + " characters."
): Rule {
  return (value) =>
    !blank(value) &&
    (Array.isArray(value) ? value.length : String(value).length) < count
      ? message
      : undefined
}
function maxLength(
  count: number,
  message = "Use at most " + count + " characters."
): Rule {
  return (value) =>
    !blank(value) &&
    (Array.isArray(value) ? value.length : String(value).length) > count
      ? message
      : undefined
}
function min(
  number: number,
  message = "Minimum value is " + number + "."
): Rule {
  return (value) =>
    !blank(value) && !(Number(value) >= number) ? message : undefined
}
function max(
  number: number,
  message = "Maximum value is " + number + "."
): Rule {
  return (value) =>
    !blank(value) && !(Number(value) <= number) ? message : undefined
}
function matchesField(name: string, message = "Values must match."): Rule {
  return (value, values) =>
    value !== readPath(values, name) ? message : undefined
}
function when<T extends object>(
  condition: (values: T) => boolean,
  rule: Rule<T>
): Rule<T> {
  return (value, values, signal, name) =>
    condition(values) ? rule(value, values, signal, name) : undefined
}
function files(options: {
  types?: string[]
  maxBytes?: number
  maxCount?: number
  messages?: { type?: string; size?: string; count?: string }
}): Rule {
  return (value) => {
    if (!value) return
    const items: File[] =
      typeof File !== "undefined" && value instanceof File
        ? [value]
        : Array.from(value as FileList)
    const errors: string[] = []
    if (options.maxCount != null && items.length > options.maxCount)
      errors.push(options.messages?.count ?? "Too many files.")
    if (
      options.types &&
      items.some(
        (file) =>
          !options.types!.some((type) =>
            type.endsWith("/*")
              ? file.type.startsWith(type.slice(0, -1))
              : type === file.type
          )
      )
    )
      errors.push(options.messages?.type ?? "Unsupported file type.")
    if (
      options.maxBytes != null &&
      items.some((file) => file.size > options.maxBytes!)
    )
      errors.push(options.messages?.size ?? "File too large.")
    return errors
  }
}
export {
  required,
  email,
  url,
  pattern,
  minLength,
  maxLength,
  min,
  max,
  matchesField,
  when,
  files,
}
