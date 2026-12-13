import { createApp, h, ref } from "vue"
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
  const Form = {
    setup() {
      const f = (window.f =
        opts.api === "createForm" ? createForm(options) : useForm(options))
      const version = ref(0)
      if (opts.api === "createForm" && opts.controlled)
        f.subscribe(() => version.value++)

      return () => {
        void version.value
        return h("form", { ref: f.ref }, [
          h(Select, {
            items,
            name: "city",
            ...(opts.controlled
              ? {
                  modelValue: f.values.city,
                  "onUpdate:modelValue": (v) => f.setValue("city", v),
                }
              : {}),
          }),
        ])
      }
    },
  }
  const Combo = {
    setup() {
      const list = ref(opts.list)
      window.set = (l) => (list.value = l)
      return () =>
        h(Combobox, {}, () => [
          h("input", { role: "combobox" }),
          h("div", { role: "listbox", popover: "manual" }, [
            ...list.value.map((s) => h("div", { role: "option", key: s }, s)),
            h("div", { "data-empty": "" }, "None"),
          ]),
        ])
    },
  }
  const all = {
    login: Login,
    second: Dashboard,
    btn: {
      render: () =>
        h("div", { id: "copy" }, [
          h(Button, { variant: "destructive" }, () => "Remove"),
        ]),
    },
    form: Form,
    combo: Combo,
  }
  const order = ref([])
  window.mount = (names) => (order.value = names)
  createApp({
    render: () => order.value.map((n) => h(all[n], { key: n })),
  }).mount(el)
}
