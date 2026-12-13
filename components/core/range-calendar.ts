export type DateRange = { start: string; end: string }
export type Options = {
  min?: string
  max?: string
  singleMonth?: boolean
  locale?: string
  name?: string
}
function date(iso: string) {
  return new Date(iso + "T12:00:00")
}
export function iso(d: Date) {
  return [
    String(d.getFullYear()).padStart(4, "0"),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-")
}
export function monthOf(s: string) {
  return s.slice(0, 7) + "-01"
}
function shift(s: string, n: number) {
  const d = date(s)
  d.setDate(d.getDate() + n)
  return iso(d)
}
function month(s: string, n: number) {
  const d = date(s)
  d.setMonth(d.getMonth() + n, 1)
  return iso(d)
}
export function calendar(
  props: Options,
  value: DateRange,
  page: string,
  cursor: string,
  hover: string,
  select: (range: DateRange) => void,
  turn: (s: string) => void,
  focus: (s: string) => void,
  preview: (s: string) => void
) {
  const { locale = "en-US", min = "0001-01-01", max = "9999-12-31" } = props
  const today = iso(new Date())
  const format = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  })
  const full = new Intl.DateTimeFormat(locale, { dateStyle: "full" })
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "narrow" })
  const days = Array.from({ length: 7 }, (_, i) =>
    weekday.format(new Date(2023, 0, i + 1))
  )
  const clamp = (day: string) => (day < min ? min : day > max ? max : day)
  const pending = value.start && !value.end
  const range = [value.start, value.end || hover || value.start].sort()
  const months = Array.from({ length: props.singleMonth ? 1 : 2 }, (_, i) => {
    const first = month(page, i)
    const start = shift(first, -date(first).getDay())
    const end = shift(month(first, 1), -1)
    const weeks = Math.ceil((date(first).getDay() + date(end).getDate()) / 7)
    return {
      label: format.format(date(first)),
      weeks: Array.from({ length: weeks }, (_, w) =>
        Array.from({ length: 7 }, (_, j) => {
          const day = shift(start, w * 7 + j)
          const outside = day < first || day > end
          const disabled = outside || day < min || day > max
          const selected =
            !disabled && !!value.start && day >= range[0] && day <= range[1]
          return {
            day,
            disabled,
            outside,
            label: full.format(date(day)),
            number: date(day).getDate(),
            today: today === day,
            tab: !disabled && day === cursor ? 0 : -1,
            selected,
            edge: selected && (day === value.start || day === value.end),
          }
        })
      ),
    }
  })
  function choose(day: string) {
    focus(day)
    preview("")
    select(
      pending
        ? day < value.start
          ? { start: day, end: value.start }
          : { start: value.start, end: day }
        : { start: day, end: "" }
    )
  }
  function navigate(n: number) {
    const next = month(page, n)
    turn(next)
    focus(clamp(next))
    preview("")
  }
  function key(event: KeyboardEvent, day: string) {
    const button = event.target as HTMLButtonElement
    const root = button.closest(".ui-range-calendar")!
    const direction = getComputedStyle(button).direction === "rtl" ? -1 : 1
    const offset = date(day).getDay()
    const moves: Record<string, number> = {
      ArrowRight: direction,
      ArrowLeft: -direction,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -offset,
      End: 6 - offset,
    }
    let next = ""
    if (event.key === "PageUp" || event.key === "PageDown") {
      const dest = month(
        day,
        (event.key === "PageUp" ? -1 : 1) * (event.shiftKey ? 12 : 1)
      )
      next = shift(
        dest,
        Math.min(
          date(day).getDate(),
          date(shift(month(dest, 1), -1)).getDate()
        ) - 1
      )
    } else if (Object.hasOwn(moves, event.key))
      next = shift(day, moves[event.key])
    else return
    event.preventDefault()
    next = clamp(next)
    const find = () =>
      root.querySelector<HTMLButtonElement>('[data-day="' + next + '"]:enabled')
    if (!find()?.offsetWidth) turn(monthOf(next))
    focus(next)
    preview(next)
    if (find()?.offsetWidth) find()?.focus()
    else requestAnimationFrame(() => find()?.focus())
  }
  return {
    months,
    days,
    choose,
    navigate,
    key,
    pending,
    prev: page <= monthOf(min),
    next: page >= monthOf(max),
  }
}
