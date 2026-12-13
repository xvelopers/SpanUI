// The same keyed child updates run through each framework's renderer.
export function collections(h, Tabs, Command, { names, disabled, nested }) {
  function tabs(id, labels, child) {
    return h(Tabs, { id }, [
      h(
        "div",
        { key: "list", role: "tablist" },
        labels.map((label) =>
          h(
            "button",
            {
              key: label,
              role: "tab",
              disabled: disabled.includes(label),
            },
            label
          )
        )
      ),
      ...labels.map((label, index) =>
        h("div", { key: "panel-" + label, role: "tabpanel" }, [
          label,
          index === 0 ? child : null,
        ])
      ),
    ])
  }
  function commands(id, labels, child) {
    return h(Command, { id }, [
      h("input", { key: "input", role: "combobox" }),
      h("div", { key: "list", role: "listbox" }, [
        h(
          "div",
          { key: "group", role: "group" },
          labels.map((label) =>
            h(
              "div",
              {
                key: label,
                role: "option",
                "aria-disabled": String(disabled.includes(label)),
              },
              h("span", null, label)
            )
          )
        ),
        h("div", { key: "empty", "data-empty": "" }, "None"),
        child,
      ]),
    ])
  }
  return h("main", null, [
    tabs("tabs", names, nested ? tabs("inner-tabs", ["One", "Two"]) : null),
    commands(
      "commands",
      names,
      nested ? commands("inner-commands", ["First", "Second"]) : null
    ),
  ])
}
