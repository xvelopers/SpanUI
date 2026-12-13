export type Options = {
  label?: string
  name?: string
  placeholder?: string
  disabled?: boolean
  max?: number
  suggestions?: string[]
}
export function tagControl(
  props: Options,
  values: string[],
  query: string,
  active: number,
  search: (s: string) => void,
  highlight: (i: number) => void,
  update: (v: string[]) => void
) {
  const limit = props.max ?? Infinity
  const seen = new Set(values.map((v) => v.toLowerCase()))
  const options =
    values.length >= limit
      ? []
      : (props.suggestions
          ?.filter(
            (v) =>
              !seen.has(v.toLowerCase()) &&
              v.toLowerCase().includes(query.toLowerCase())
          )
          .slice(0, 5) ?? [])
  const open = active >= 0 && options.length > 0
  function remove(index: number) {
    update(values.filter((_, i) => i !== index))
    highlight(-1)
  }
  function input(s: string) {
    search(s)
    highlight(0)
  }
  function add(text: string) {
    const next = [...values]
    const added = new Set(seen)
    for (const raw of text.split(/[,\r\n]/)) {
      const tag = raw.trim()
      if (!tag || added.has(tag.toLowerCase()) || next.length >= limit) continue
      added.add(tag.toLowerCase())
      next.push(tag)
    }
    if (next.length > values.length) update(next)
    input("")
  }
  function key(e: KeyboardEvent) {
    if (e.isComposing) return
    if (e.key === "Backspace" && !query && values.length)
      remove(values.length - 1)
    else if (e.key === "Escape") highlight(-1)
    else if (options.length && (e.key === "ArrowUp" || e.key === "ArrowDown"))
      highlight(
        active < 0
          ? 0
          : (active + (e.key === "ArrowDown" ? 1 : -1) + options.length) %
              options.length
      )
    else if (e.key === "Enter" && open) add(options[active] ?? query)
    else if (e.key === "," || (e.key === "Enter" && query.trim())) add(query)
    else return
    e.preventDefault()
  }
  function paste(e: ClipboardEvent) {
    const text = e.clipboardData?.getData("text") ?? ""
    if (/[,\r\n]/.test(text)) {
      e.preventDefault()
      add(query + text)
    }
  }
  return { options, open, input, add, key, remove, paste }
}
