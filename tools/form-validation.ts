// SpanUI forms. The state and rules work without a DOM. Attaching ref is optional.
type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
type Problems = Record<string, string>
type Issues = Record<string, string | readonly string[]>
type MaybeAsync<T> = T | Promise<T>
type Rule<T extends object = object> = (
  value: unknown,
  values: T,
  signal: AbortSignal,
  name: string
) => MaybeAsync<string | readonly string[] | undefined | void>
type Submit<T extends object> = (
  values: T,
  signal: AbortSignal
) => MaybeAsync<void | Issues>
type FormOptions<T extends object = Record<string, unknown>> = {
  initialValues?: T
  mode?: "input" | "blur" | "submit"
  debounceMs?: number
  rules?: Record<string, Rule<T> | readonly Rule<T>[]>
  schema?: (values: T, signal: AbortSignal) => MaybeAsync<Issues | void>
  onSubmit?: Submit<T>
  success?: string
  messages?: Partial<
    Record<
      | "required"
      | "email"
      | "url"
      | "checking"
      | "invalid"
      | "failed"
      | "validation",
      string
    >
  >
  // Native forms may use FormData directly, including files and repeated names.
  mount?: (
    form: HTMLFormElement,
    signal: AbortSignal
  ) => void | FormOptions<T>["submit"]
  rule?: (field: Control, data: FormData) => string | undefined
  submit?: (
    data: FormData,
    signal: AbortSignal,
    form: HTMLFormElement
  ) => MaybeAsync<void | Issues | string>
}
function fieldPath(name: string) {
  const parts = name.replace(/\[(\d+)\]/g, ".$1").split(".")
  if (
    parts.some(
      (key) =>
        !key ||
        ["__proto__", "prototype", "constructor"].includes(key) ||
        (/^\d+$/.test(key) && Number(key) > 100000)
    )
  )
    throw new Error("Invalid field path: " + name)
  return parts
}
function readPath(data: unknown, name: string): unknown {
  return fieldPath(name).reduce<unknown>(
    (current, key) =>
      current != null && Object.hasOwn(Object(current), key)
        ? (current as Record<string, unknown>)[key]
        : undefined,
    data
  )
}
function plain(value: unknown): value is Record<string, unknown> {
  return (
    !!value &&
    typeof value === "object" &&
    Object.getPrototypeOf(value) === Object.prototype
  )
}
function snapshot<V>(value: V): V {
  if (Array.isArray(value)) return value.map(snapshot) as V
  if (plain(value))
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, snapshot(v)])
    ) as V
  if (value instanceof Date) return new Date(value) as V
  return value
}
function same(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime()
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((v, i) => same(v, b[i]))
  return (
    plain(a) &&
    plain(b) &&
    Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every((k) => Object.hasOwn(b, k) && same(a[k], b[k]))
  )
}
function writePath<T extends object>(
  source: T,
  name: string,
  value: unknown
): T {
  const result = { ...source }
  const keys = fieldPath(name)
  let cursor = result as Record<string, unknown>
  keys.forEach((key, i) => {
    if (i === keys.length - 1) {
      cursor[key] = snapshot(value)
      return
    }
    const previous = cursor[key]
    const next = Array.isArray(previous)
      ? previous.slice()
      : plain(previous)
        ? { ...previous }
        : /^\d+$/.test(keys[i + 1])
          ? []
          : {}
    cursor[key] = next
    cursor = next as Record<string, unknown>
  })
  return result
}
function createForm<T extends object = Record<string, unknown>>(
  options: FormOptions<T> = {}
) {
  let initial = snapshot(options.initialValues ?? ({} as T))
  let values = snapshot(initial)
  const validated = new Set<string>()
  let touched: Record<string, boolean> = {}
  let errors: Record<string, string[]> = {}
  let server: Record<string, string[]> = {}
  let validating = false,
    submitting = false,
    status = "",
    revision = 0
  let pending: AbortController | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let mountedSubmit: FormOptions<T>["submit"]
  let element: HTMLFormElement | null = null
  let binding: AbortController | undefined
  const listeners = new Set<() => void>()
  const key = (name: string) => fieldPath(name).join(".")
  const getValue = (name: string) => readPath(values, name)
  const message = (
    k: keyof NonNullable<FormOptions<T>["messages"]>,
    fallback: string
  ) => options.messages?.[k] ?? fallback
  const list = (issues: string | readonly string[] | void) =>
    !issues
      ? []
      : typeof issues === "string"
        ? [issues]
        : issues.filter(Boolean)
  function subscribe(fn: () => void) {
    listeners.add(fn)
    return () => {
      listeners.delete(fn)
    }
  }
  function publish() {
    revision++
    if (element) render(element)
    for (const fn of listeners) fn()
  }
  function cancel() {
    clearTimeout(timer)
    pending?.abort()
    pending = undefined
    validating = submitting = false
    status = ""
  }
  function dirtyFields() {
    const fields: Record<string, boolean> = {}
    function visit(a: unknown, b: unknown, path: string) {
      if (same(a, b)) return
      if (path) fields[path] = true
      if ((plain(a) || Array.isArray(a)) && (plain(b) || Array.isArray(b))) {
        for (const k of new Set([...Object.keys(a), ...Object.keys(b)]))
          visit(Reflect.get(a, k), Reflect.get(b, k), path ? path + "." + k : k)
      }
    }
    visit(values, initial, "")
    return fields
  }
  function setError(name: string, issue: string | readonly string[]) {
    cancel()
    const id = key(name),
      messages = list(issue)
    if (messages.length) errors[id] = server[id] = messages
    else {
      delete errors[id]
      delete server[id]
    }
    publish()
  }
  function clearErrors(name?: string) {
    cancel()
    if (!name) {
      errors = {}
      server = {}
    } else {
      const id = key(name)
      delete errors[id]
      delete server[id]
    }
    publish()
  }
  function schedule(names: string[]) {
    if (!names.length) {
      publish()
      return
    }
    if (options.debounceMs && options.debounceMs > 0) {
      validating = true
      timer = setTimeout(() => void check(names), options.debounceMs)
      publish()
    } else void check(names)
  }
  function recheck() {
    schedule(
      Object.keys(touched).filter(
        (id) =>
          options.mode === "input" ||
          options.mode === "blur" ||
          validated.has(id)
      )
    )
  }
  function changed(names: string[]) {
    cancel()
    delete errors._form
    delete server._form
    for (const id of names) {
      for (const k of Object.keys(server))
        if (k === id || k.startsWith(id + ".")) {
          delete errors[k]
          delete server[k]
        }
      if (options.mode === "input") touched[id] = true
    }
    recheck()
  }
  function setValue(name: string, value: unknown) {
    const id = key(name)
    if (same(getValue(id), value)) return
    values = writePath(values, id, value)
    writeControls(id)
    changed([id])
  }
  function touch(name: string) {
    const id = key(name)
    touched[id] = true
    if (options.mode === "blur" && !submitting) {
      cancel()
      schedule(Object.keys(touched))
    } else publish()
  }
  function resetField(name: string) {
    const id = key(name)
    cancel()
    for (const k of validated)
      if (k === id || k.startsWith(id + ".")) validated.delete(k)
    values = writePath(values, id, readPath(initial, id))
    for (const group of [touched, errors, server])
      for (const k of Object.keys(group))
        if (k === id || k.startsWith(id + ".")) delete group[k]
    writeControls(id)
    publish()
  }
  function reset(next?: T) {
    cancel()
    if (next !== undefined) initial = snapshot(next)
    values = snapshot(initial)
    validated.clear()
    errors = {}
    server = {}
    touched = {}
    writeControls()
    publish()
  }
  // Preserve metadata for surviving array entries, including nested errors.
  function replaceRows(path: string, rows: unknown[], order: number[]) {
    const id = key(path)
    function remap<V>(record: Record<string, V>) {
      const out: Record<string, V> = {}
      for (const [name, value] of Object.entries(record)) {
        if (!name.startsWith(id + ".")) {
          out[name] = value
          continue
        }
        const [index, ...tail] = name.slice(id.length + 1).split(".")
        const next = order.indexOf(Number(index))
        if (next >= 0) out[[id, next, ...tail].join(".")] = value
      }
      return out
    }
    const kept = remap(
      Object.fromEntries(Array.from(validated, (id) => [id, true]))
    )
    validated.clear()
    Object.keys(kept).forEach((id) => validated.add(id))
    touched = remap(touched)
    errors = remap(errors)
    server = remap(server)
    values = writePath(values, id, rows)
    cancel()
    publish()
    const version = revision
    queueMicrotask(() => {
      if (revision === version && !submitting) recheck()
    })
  }

  function groups() {
    const map = new Map<string, Control[]>()
    if (element)
      for (const input of element.querySelectorAll<Control>(
        "input[name], textarea[name], select[name]"
      )) {
        if (!input.name) continue
        const id = key(input.name)
        const group = map.get(id) ?? []
        group.push(input)
        map.set(id, group)
      }
    return map
  }
  function readControls(group: Control[], current: unknown, multiple: boolean) {
    const first = group[0]
    if (first instanceof HTMLInputElement) {
      const inputs = group as HTMLInputElement[]
      if (first.type === "radio")
        return inputs.find((i) => i.checked)?.value ?? ""
      if (first.type === "checkbox")
        return multiple || Array.isArray(current)
          ? inputs.filter((i) => i.checked).map((i) => i.value)
          : first.checked
      if (first.type === "file") return Array.from(first.files ?? [])
      if (
        first.type === "number" ||
        first.type === "range" ||
        typeof current === "number"
      )
        return first.value === "" ? "" : Number(first.value)
    }
    if (first instanceof HTMLSelectElement && first.multiple)
      return Array.from(first.selectedOptions)
        .filter((opt) => !opt.matches(":disabled"))
        .map((opt) => opt.value)
    if (multiple || Array.isArray(current)) return group.map((i) => i.value)
    return first.value
  }
  function writeGroup(group: Control[], value: unknown) {
    group.forEach((field, i) => {
      if (field instanceof HTMLInputElement) {
        if (field.type === "radio") {
          field.checked = field.value === String(value)
          return
        }
        if (field.type === "checkbox") {
          field.checked = Array.isArray(value)
            ? value.includes(field.value)
            : !!value
          return
        }
        if (field.type === "file") {
          if (!Array.isArray(value) || !value.length) field.value = ""
          return
        }
      }
      if (field instanceof HTMLSelectElement && field.multiple) {
        for (const opt of field.options)
          opt.selected = Array.isArray(value) && value.includes(opt.value)
        return
      }
      const text = String((Array.isArray(value) ? value[i] : value) ?? "")
      if (field.value !== text) field.value = text
      // Programmatic writes don't fire input/change. Sync the rendered Select
      // without reporting a user edit or triggering another form scan.
      if (
        field instanceof HTMLSelectElement &&
        field.hasAttribute("data-select-proxy")
      )
        field.dispatchEvent(new Event("spanui-sync"))
    })
  }
  function writeControls(name?: string) {
    for (const [id, group] of groups()) {
      if (name && name !== id && !id.startsWith(name + ".")) continue
      writeGroup(
        group.filter((field) => !field.matches(":disabled")),
        getValue(id)
      )
    }
  }
  function scan(init = false) {
    const edits: string[] = []
    for (const [id, group] of groups()) {
      const enabled = group.filter((field) => !field.matches(":disabled"))
      if (!enabled.length) continue
      const current = getValue(id)
      if (init && current !== undefined) {
        writeGroup(enabled, current)
        continue
      }
      const next = readControls(enabled, current, group.length > 1)
      if (!same(current, next)) {
        if (init) initial = writePath(initial, id, next)
        values = writePath(values, id, next)
        edits.push(id)
      }
    }
    return edits
  }
  function target(field: Control) {
    const container = field.closest(".ui-field")
    return (
      container?.querySelector<HTMLElement>(
        '[role="combobox"],[role="spinbutton"]'
      ) ??
      (field.type === "hidden"
        ? container?.querySelector<HTMLElement>(
            "button,input:not([type=hidden])"
          )
        : null) ??
      field
    )
  }
  const submitDisabled = new Map<
    HTMLButtonElement | HTMLInputElement,
    boolean
  >()
  function render(form: HTMLFormElement) {
    for (const [id, group] of groups())
      for (const field of group) {
        const error = field.matches(":disabled") ? "" : (errors[id]?.[0] ?? "")
        field.setCustomValidity(error)
        const alert = field
          .closest(".ui-field")
          ?.querySelector<HTMLElement>('[role="alert"]')
        if (
          alert &&
          (!field.matches(":disabled") ||
            group.every((c) => c.matches(":disabled"))) &&
          alert.textContent !== error
        )
          alert.textContent = error
        const focus = target(field)
        if (error) focus.setAttribute("aria-invalid", "true")
        else focus.removeAttribute("aria-invalid")
      }
    if (submitting) {
      form.setAttribute("aria-busy", "true")
      for (const button of form.querySelectorAll<
        HTMLButtonElement | HTMLInputElement
      >("button:not([type]),button[type=submit],input[type=submit]")) {
        if (!submitDisabled.has(button))
          submitDisabled.set(button, button.disabled)
        button.disabled = true
      }
    } else {
      form.removeAttribute("aria-busy")
      for (const [button, wasDisabled] of submitDisabled)
        button.disabled = wasDisabled
      submitDisabled.clear()
    }
    const output = form.querySelector("output[role=status]")
    const text = errors._form?.[0] ?? status
    if (output && output.textContent !== text) output.textContent = text
  }
  function constraint(field: Control, data: FormData) {
    field.setCustomValidity("")
    const v = field.validity
    if (
      v.valueMissing ||
      (field.required &&
        !field.value.trim() &&
        field.type !== "checkbox" &&
        field.type !== "radio")
    )
      return (
        field.dataset.required ||
        message("required", "Please complete this field.")
      )
    if (v.typeMismatch && field.type === "email")
      return message("email", "Enter a valid email address.")
    if (v.typeMismatch && field.type === "url")
      return message("url", "Enter a full URL including https://.")
    if (v.patternMismatch && field.title) return field.title
    if (!v.valid) return field.validationMessage
    if (
      field instanceof HTMLInputElement ||
      field instanceof HTMLTextAreaElement
    ) {
      if (
        field.value &&
        field.minLength > 0 &&
        field.value.length < field.minLength
      )
        return "Use at least " + field.minLength + " characters."
      if (field.maxLength >= 0 && field.value.length > field.maxLength)
        return "Use at most " + field.maxLength + " characters."
    }
    return options.rule?.(field, data)
  }
  function focusError() {
    for (const [id, group] of groups()) {
      if (!errors[id]) continue
      const field = group.find((c) => !c.matches(":disabled"))
      if (field) {
        target(field).focus()
        return
      }
    }
  }
  async function check(
    only?: string[],
    submit = false,
    send = options.onSubmit
  ) {
    if (submitting) return false
    cancel()
    const request = new AbortController()
    pending = request
    const { signal } = request
    const controls = groups()
    const data = element ? new FormData(element) : undefined
    const rules = new Map(
      Object.entries(options.rules ?? {}).map(([name, rule]) => [
        key(name),
        rule,
      ])
    )
    const selected = new Set(
      only ?? [...controls.keys(), ...rules.keys(), ...Object.keys(server)]
    )
    const next: Record<string, string[]> = only ? { ...errors } : {}
    const input = values
    if (submit) server = {}
    validating = true
    submitting = submit
    if (submit) status = message("checking", "Checking…")
    publish()
    function merge(issues: Issues | void, remote = false) {
      if (!issues) return
      for (const [name, value] of Object.entries(issues)) {
        const id = key(name),
          messages = list(value)
        if (!messages.length || (only && id !== "_form" && !selected.has(id)))
          continue
        if (controls.get(id)?.every((f) => f.matches(":disabled"))) continue
        if (id !== "_form") {
          touched[id] = true
          validated.add(id)
        }
        next[id] = [...new Set([...(next[id] ?? []), ...messages])]
        if (remote) server[id] = messages
      }
    }
    try {
      if (!only || options.schema) delete next._form
      await Promise.all(
        [...selected].map(async (id) => {
          delete next[id]
          const group = controls.get(id)
          if (group?.every((f) => f.matches(":disabled"))) {
            delete touched[id]
            delete server[id]
            return
          }
          touched[id] = true
          validated.add(id)
          const messages = [...(server[id] ?? [])]
          if (group && data)
            for (const field of group) {
              if (field.matches(":disabled")) continue
              const issue = constraint(field, data)
              if (issue) messages.push(issue)
            }
          const rule = rules.get(id)
          if (rule)
            for (const fn of typeof rule === "function" ? [rule] : rule) {
              const issue = await fn(readPath(input, id), input, signal, id)
              if (signal.aborted) return
              messages.push(...list(issue))
            }
          if (messages.length) next[id] = [...new Set(messages)]
        })
      )
      if (signal.aborted) return false
      if (options.schema) {
        const issues = await options.schema(input, signal)
        if (signal.aborted) return false
        merge(issues)
      }
      errors = next
      validating = false
      if (
        Object.keys(errors).some(
          (id) => !only || selected.has(id) || id === "_form"
        )
      ) {
        status = ""
        if (submit) focusError()
        return false
      }
      if (submit) {
        publish()
        const result = send
          ? await send(input, signal)
          : element && data
            ? await (mountedSubmit ?? options.submit)?.(data, signal, element)
            : undefined
        if (signal.aborted) return false
        if (typeof result === "string") {
          status = result
          return true
        }
        merge(result, true)
        if (Object.keys(next).length) {
          status = Object.keys(next).some((id) => controls.has(id))
            ? ""
            : message("invalid", "Check the form and try again.")
          focusError()
          return false
        }
        status = options.success ?? ""
      }
      return true
    } catch {
      if (!signal.aborted) {
        errors = {
          ...errors,
          _form: [
            validating
              ? message("validation", "Could not validate. Try again.")
              : message("failed", "Could not submit. Try again."),
          ],
        }
        status = ""
      }
      return false
    } finally {
      if (pending === request) {
        pending = undefined
        validating = submitting = false
        publish()
      }
    }
  }

  function handleSubmit(
    event?: { preventDefault: () => void },
    send?: Submit<T>
  ) {
    event?.preventDefault()
    if (submitting) return Promise.resolve(false)
    scan()
    return check(undefined, true, send)
  }
  function dispose() {
    cancel()
    revision++
    binding?.abort()
    binding = undefined
    mountedSubmit = undefined
    element = null
  }
  function ref(node: HTMLFormElement | null) {
    if (node === element) return
    dispose()
    if (!node) return
    element = node
    binding = new AbortController()
    const { signal } = binding
    const native = node.noValidate
    node.setAttribute("data-spanui-form", "")
    node.noValidate = true
    mountedSubmit = options.mount?.(node, signal) || undefined
    scan(true)
    function edit(event: Event) {
      const names = scan()
      if (names.length || event.target === node) changed(names)
    }
    node.addEventListener("input", edit, { signal })
    node.addEventListener("change", edit, { signal })
    node.addEventListener(
      "focusout",
      (event) => {
        if (submitting) return
        for (const [id, group] of groups()) {
          const field = group.find((c) => target(c) === event.target)
          if (
            field &&
            !field.closest(".ui-field")?.contains(event.relatedTarget as Node)
          ) {
            touch(id)
            break
          }
        }
      },
      { signal }
    )
    node.addEventListener(
      "reset",
      () => {
        reset()
        queueMicrotask(() => {
          if (!signal.aborted) writeControls()
        })
      },
      { signal }
    )
    node.addEventListener(
      "submit",
      (event) => {
        void handleSubmit(event)
      },
      { signal }
    )
    signal.addEventListener(
      "abort",
      () => {
        node.noValidate = native
        node.removeAttribute("data-spanui-form")
        node.removeAttribute("aria-busy")
        for (const [button, wasDisabled] of submitDisabled)
          button.disabled = wasDisabled
        submitDisabled.clear()
        for (const group of groups().values())
          for (const field of group) field.setCustomValidity("")
      },
      { once: true }
    )
    publish()
  }
  return {
    get values() {
      return values
    },
    get errors() {
      return Object.fromEntries(
        Object.entries(errors).map(([k, v]) => [k, v[0]])
      ) as Problems
    },
    get errorMessages() {
      return { ...errors }
    },
    get touchedFields() {
      return { ...touched }
    },
    get dirtyFields() {
      return dirtyFields()
    },
    get isDirty() {
      return !same(values, initial)
    },
    get isValid() {
      return !validating && Object.keys(errors).length === 0
    },
    get isValidating() {
      return validating
    },
    get isSubmitting() {
      return submitting
    },
    get status() {
      return errors._form?.[0] ?? status
    },
    getValue,
    setValue,
    touch,
    reset,
    resetField,
    clearErrors,
    setError,
    replaceRows,
    handleSubmit,
    validate: (names?: string[]) => {
      scan()
      return check(names?.map(key))
    },
    validateField: (name: string) => {
      scan()
      return check([key(name)])
    },
    subscribe,
    getSnapshot: () => revision,
    ref,
    dispose,
  }
}
type FormController<T extends object = Record<string, unknown>> = ReturnType<
  typeof createForm<T>
>
// Compatibility for existing direct DOM users.
function bindForm(
  form: HTMLFormElement,
  options: FormOptions,
  signal: AbortSignal
) {
  const controller = createForm(options)
  if (!signal.aborted) {
    controller.ref(form)
    signal.addEventListener("abort", controller.dispose, { once: true })
  }
  return controller
}
export {
  createForm,
  bindForm,
  readPath,
  type Rule,
  type Issues,
  type FormOptions,
  type FormController,
  type Problems,
}
