import { type FormController } from "./form-validation"
// Opt in by listing the top-level, JSON-safe fields suitable for a local draft.
function persistForm<T extends object>(
  form: FormController<T>,
  options: {
    key: string
    fields: (keyof T & string)[]
    storage?: Pick<Storage, "getItem" | "setItem" | "removeItem">
    delay?: number
    onError?: (error: unknown) => void
  }
) {
  const storage = () => options.storage ?? localStorage
  let timer: ReturnType<typeof setTimeout> | undefined
  let previous = form.values
  function save() {
    clearTimeout(timer)
    try {
      const data = Object.fromEntries(
        options.fields.map((name) => [name, form.values[name]])
      )
      storage().setItem(
        options.key,
        JSON.stringify(data, (_, value) => {
          if (typeof Blob !== "undefined" && value instanceof Blob)
            throw new TypeError("Files cannot be stored in a draft.")
          return value
        })
      )
    } catch (error) {
      options.onError?.(error)
    }
  }
  function clear() {
    clearTimeout(timer)
    try {
      storage().removeItem(options.key)
    } catch (error) {
      options.onError?.(error)
    }
  }
  function restore() {
    try {
      const draft = JSON.parse(storage().getItem(options.key) ?? "null")
      if (!draft || typeof draft !== "object") return false
      for (const name of options.fields)
        if (Object.hasOwn(draft, name)) form.setValue(name, draft[name])
      clearTimeout(timer)
      return true
    } catch (error) {
      options.onError?.(error)
      return false
    }
  }
  const stop = form.subscribe(() => {
    if (form.values === previous) return
    previous = form.values
    clearTimeout(timer)
    if (form.isDirty) timer = setTimeout(save, options.delay ?? 400)
    else clear()
  })
  return {
    save,
    restore,
    clear,
    dispose() {
      clearTimeout(timer)
      stop()
    },
  }
}
export { persistForm }
