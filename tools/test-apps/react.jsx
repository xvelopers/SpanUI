import * as React from "react"
import { createRoot } from "react-dom/client"
export function mountFixture({
  createForm,
  useForm,
  Select,
  Combobox,
  Button,
  Login,
  Dashboard,
  el,
  items,
  options,
  opts,
}) {
  const root = createRoot(el)
  function PlainForm() {
    const f = React.useMemo(() => createForm(options), [])
    return opts.controlled ? <Subscribed form={f} /> : <Form form={f} />
  }
  function Subscribed({ form }) {
    React.useSyncExternalStore(form.subscribe, form.getSnapshot)
    return <Form form={form} />
  }
  function HookForm() {
    const form = useForm(options)
    return <Form form={form} />
  }
  function Form({ form: f }) {
    window.f = f
    return (
      <form ref={f.ref}>
        <Select
          name="city"
          items={items}
          {...(opts.controlled
            ? {
                value: f.values.city,
                onValueChange: (v) => f.setValue("city", v),
              }
            : { defaultValue: "Amsterdam" })}
        />
      </form>
    )
  }
  function Combo() {
    const [list, set] = React.useState(opts.list)
    window.set = set
    return (
      <Combobox>
        <input role="combobox" />
        <div role="listbox" popover="manual">
          {list.map((s) => (
            <div role="option" key={s}>
              {s}
            </div>
          ))}
          <div data-empty="">None</div>
        </div>
      </Combobox>
    )
  }
  const all = {
    login: <Login />,
    second: <Dashboard />,
    btn: (
      <div id="copy">
        <Button variant="destructive">Remove</Button>
      </div>
    ),
    form: opts.api === "createForm" ? <PlainForm /> : <HookForm />,
    combo: <Combo />,
  }
  window.mount = (names) =>
    root.render(
      <>
        {names.map((n) => (
          <div key={n}>{all[n]}</div>
        ))}
      </>
    )
}
