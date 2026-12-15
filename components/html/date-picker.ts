import { setup as calendar } from "../core/calendar.ts"
import { setup as picker } from "../core/date-picker.ts"

export function mount(root: HTMLDivElement) {
  const closeCalendar = calendar(root)
  const closePicker = picker(root)
  return () => {
    closePicker()
    closeCalendar()
  }
}
