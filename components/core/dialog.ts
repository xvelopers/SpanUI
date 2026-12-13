// An undefined state leaves the native dialog under its trigger's control.
export function syncDialog(
  element: HTMLDialogElement | null | undefined,
  open: boolean | undefined,
  modal = true
) {
  if (!element || open === undefined) return
  if (!open) return element.close()
  element.returnValue = ""
  if (modal) element.showModal()
  else element.show()
}
