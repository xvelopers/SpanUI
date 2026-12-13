export type Options = {
  label: string
  name?: string
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  locale?: string
  formatOptions?: Intl.NumberFormatOptions
}
export function numberControl(
  {
    locale = "en-US",
    formatOptions,
    min = -Infinity,
    max = Infinity,
    step = 1,
    disabled,
  }: Options,
  current: number,
  change: (n: number) => void
) {
  const fmt = new Intl.NumberFormat(locale, {
    maximumFractionDigits: Math.max(
      3,
      formatOptions?.minimumFractionDigits ?? 0,
      String(step).split(".")[1]?.length ?? 0
    ),
    ...formatOptions,
  })
  const bound = (n: number) => Math.min(max, Math.max(min, n))
  const value = bound(current)
  const text = fmt.format(value)
  function commit(input: HTMLInputElement) {
    const raw = input.value.trim()
    if (raw === text) return
    const digits = new Intl.NumberFormat(locale, { useGrouping: false })
    const decimal =
      digits.formatToParts(1.1).find((p) => p.type === "decimal")?.value ?? "."
    let s = raw
    for (let d = 0; d < 10; d++) s = s.replaceAll(digits.format(d), String(d))
    for (const part of fmt.formatToParts(-12345.6)) {
      if (part.type === "minusSign") s = s.replaceAll(part.value, "-")
      if (
        ["group", "currency", "percentSign", "unit", "literal"].includes(
          part.type
        )
      )
        s = s.replaceAll(part.value, "")
    }
    s = s.replace(decimal, ".").replace(/\s/g, "")
    const n = Number(s) / (formatOptions?.style === "percent" ? 100 : 1)
    input.value = text
    if (s && Number.isFinite(n)) change(bound(n))
  }
  function move(d: number) {
    change(bound(Number((value + step * d).toPrecision(14))))
  }
  function key(e: KeyboardEvent, input: HTMLInputElement) {
    if (e.isComposing) return
    if (e.key === "Enter") commit(input)
    else if (e.key === "Escape") input.value = text
    else if (e.key === "Home" && Number.isFinite(min)) change(min)
    else if (e.key === "End" && Number.isFinite(max)) change(max)
    else if (e.key === "ArrowUp" || e.key === "ArrowDown")
      move(e.key === "ArrowUp" ? 1 : -1)
    else return
    e.preventDefault()
  }
  return {
    value,
    text,
    key,
    move,
    commit,
    blocked: (d: number) => disabled || (d < 0 ? value <= min : value >= max),
  }
}
