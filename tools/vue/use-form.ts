import { shallowRef, onScopeDispose } from "vue"
import { createForm, type FormOptions } from "../form-validation"

function useForm<T extends object = Record<string, unknown>>(
  options: FormOptions<T> = {}
) {
  const form = createForm(options)
  const version = shallowRef(0)
  const unsubscribe = form.subscribe(() => {
    version.value = form.getSnapshot()
  })
  onScopeDispose(() => {
    unsubscribe()
    form.dispose()
  })
  const models = new WeakMap<object, object>()
  function attach(node: unknown) {
    if (node !== null && !(node instanceof HTMLFormElement))
      throw new TypeError("Attach form.ref to a form element")
    form.ref(node)
  }
  // Writes from v-model use the same path as setValue and native input events.
  function model(data: object, path = ""): object {
    const cached = models.get(data)
    if (cached) return cached
    const proxy = new Proxy(data, {
      get(target, key) {
        void version.value
        if (typeof key !== "string" || !Object.hasOwn(target, key))
          return Reflect.get(target, key)
        const name = path ? path + "." + key : key
        const value = form.getValue(name)
        return value &&
          typeof value === "object" &&
          (Array.isArray(value) ||
            Object.getPrototypeOf(value) === Object.prototype)
          ? model(value, name)
          : value
      },
      set(_, key, value) {
        if (typeof key !== "string") return false
        form.setValue(path ? path + "." + key : key, value)
        return true
      },
    })
    models.set(data, proxy)
    return proxy
  }
  return new Proxy(form, {
    get(target, key) {
      if (key === "ref") return attach
      if (key === "getValue") void version.value
      if (key === "values") {
        void version.value
        return model(target.values)
      }
      if (typeof Reflect.get(target, key) !== "function") void version.value
      return Reflect.get(target, key)
    },
  }) as Omit<typeof form, "ref"> & { ref: typeof attach }
}
export { useForm }
