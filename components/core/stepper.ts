export type Options = {
  steps: {
    title: string
    description?: string
    icon?: string
    disabled?: boolean
  }[]
  vertical?: boolean
  linear?: boolean
}
export const check = "M5 12l4 4L19 6"
export function navigate(event: KeyboardEvent, list: HTMLOListElement) {
  const buttons = Array.from(
    list.querySelectorAll<HTMLButtonElement>("button:enabled")
  )
  const index = buttons.indexOf(event.target as HTMLButtonElement)
  const dir = getComputedStyle(list).direction === "rtl" ? -1 : 1
  const targets: Record<string, number> = {
    ArrowLeft: index - dir,
    ArrowRight: index + dir,
    ArrowUp: index - 1,
    ArrowDown: index + 1,
    Home: 0,
    End: buttons.length - 1,
  }
  const next = targets[event.key]
  if (next === undefined || index < 0) return
  event.preventDefault()
  buttons[(next + buttons.length) % buttons.length]?.focus()
}
