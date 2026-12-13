import { type FormController } from "./form-validation"
// The framework adapter subscribes to the parent form, so arrays need no separate store.
function useFieldArray<T extends object>(
  form: FormController<T>,
  name: string
) {
  function items(): unknown[] {
    const value = form.getValue(name)
    if (!Array.isArray(value))
      throw new TypeError(name + " must be an array in initialValues")
    return value
  }
  function change(edit: (order: number[]) => void, item?: unknown) {
    const rows = items()
    const order = rows.map((_, i) => i)
    edit(order)
    form.replaceRows(
      name,
      order.map((i) => (i < 0 ? item : rows[i])),
      order
    )
  }
  function index(i: number, allowEnd = false) {
    if (
      !Number.isInteger(i) ||
      i < 0 ||
      i >= items().length + (allowEnd ? 1 : 0)
    )
      throw new RangeError("Invalid row index")
    return i
  }
  return {
    get fields() {
      return items()
    },
    append: (item: unknown) => change((order) => order.push(-1), item),
    insert: (i: number, item: unknown) =>
      change((order) => order.splice(index(i, true), 0, -1), item),
    remove: (i: number) => change((order) => order.splice(index(i), 1)),
    move: (from: number, to: number) =>
      change((order) =>
        order.splice(index(to), 0, ...order.splice(index(from), 1))
      ),
    swap: (a: number, b: number) =>
      change((order) => {
        index(a)
        index(b)
        ;[order[a], order[b]] = [order[b], order[a]]
      }),
    update: (i: number, value: unknown) =>
      form.setValue(name + "." + index(i), value),
  }
}
export { useFieldArray }
