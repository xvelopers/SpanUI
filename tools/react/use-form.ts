"use client"
import * as React from "react"
import { createForm, type FormOptions } from "../form-validation"

function useForm<T extends object = Record<string, unknown>>(
  options: FormOptions<T> = {}
) {
  const current = React.useRef(options)
  React.useLayoutEffect(() => {
    current.current = options
  })
  const [form] = React.useState(() =>
    createForm<T>(
      new Proxy(options, {
        get: (_, key) => Reflect.get(current.current, key),
      })
    )
  )
  React.useSyncExternalStore(form.subscribe, form.getSnapshot, form.getSnapshot)
  React.useEffect(() => () => form.dispose(), [form])
  return form
}
export { useForm }
