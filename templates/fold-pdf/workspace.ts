import { computed, ref, shallowRef, watch } from "vue"
import { preferences, accents } from "./preferences"
import { tools, type Draft } from "./data"

export function createWorkspace() {
  const narrow = matchMedia("(max-width: 999px)")
  const overlay = ref(narrow.matches)
  const discover = ref(!overlay.value)
  const dialog = ref("")
  const current = ref(location.hash.slice(2))
  const recent = shallowRef<File[]>([])
  const file = shallowRef<File>()
  const draft = ref<Draft>()
  const showTools = ref(false)
  const editing = computed(
    () =>
      current.value === "editor" ||
      (current.value === "view" && !file.value && !!draft.value)
  )
  const returnTo = ref("home")
  watch(
    current,
    (route, previous) => {
      if (route === "settings") returnTo.value = previous || "home"
      if (route === "editor") {
        draft.value ??= { name: "Untitled", ratio: 8.5 / 11, pages: [""] }
        showTools.value = true
      }
    },
    { immediate: true }
  )
  const theme = computed(() => {
    const dark = preferences.theme === "Dark"
    const color =
      dark && preferences.color === accents.Black
        ? "#f5f5f5"
        : preferences.color
    return {
      "--primary": color,
      "--primary-foreground": [
        "#f5f5f5",
        accents.Orange,
        accents.Yellow,
      ].includes(color)
        ? "#171717"
        : "white",
      "--field": preferences.skin === "Blue" ? "#dceaff" : "#f2f2f2",
    }
  })
  const queue = shallowRef<File[]>([])
  const picker = ref<HTMLInputElement>()
  const folder = ref<HTMLInputElement>()
  const tool = computed(() => tools.find((item) => item.id === current.value))
  const documentName = computed(
    () => file.value?.name || (draft.value ? draft.value.name + ".pdf" : "")
  )
  const heading = computed(() => {
    if (current.value === "settings") return "Settings"
    if (current.value === "new") return "New from template"
    if (current.value === "view") return documentName.value
    return tool.value?.id === "organize" ? "Organize pages" : tool.value?.name
  })
  const formats = computed(() =>
    tool.value?.id === "images"
      ? ".png,.jpg,.jpeg"
      : tool.value?.id === "text"
        ? ".docx,.txt"
        : ".pdf"
  )
  const panels: Record<string, string> = {
    commands: "Command palette",
    recent: "Recent files",
    support: "Support FoldPDF",
    help: "Workspace help",
  }

  function resize() {
    overlay.value = narrow.matches
    discover.value = !overlay.value
  }
  function sync() {
    current.value = location.hash.slice(2)
    if (overlay.value) discover.value = false
    dialog.value = ""
  }
  function go(id: string) {
    location.hash = "/" + id
    sync()
  }
  function action(id: string) {
    dialog.value = ""
    if (id === "discover") {
      discover.value = !discover.value
      return
    }
    if (overlay.value) discover.value = false
    if (id === "editor" && editing.value) {
      showTools.value = !showTools.value
      return
    }
    if (panels[id]) dialog.value = panels[id]
    else if (id === "open") choose("open")
    else if (id === "folder") folder.value?.click()
    else go(id)
  }
  function choose(mode: "tool" | "open") {
    picker.value!.dataset.mode = mode
    picker.value!.accept = mode === "tool" ? formats.value : ".pdf"
    picker.value!.click()
  }
  function open(fileToOpen: File) {
    file.value = fileToOpen
    go("view")
  }
  function create(value: Draft) {
    showTools.value = false
    draft.value = value
    resume()
  }
  function resume() {
    file.value = undefined
    go("view")
  }
  function select(list: FileList | null, mode: "tool" | "folder" | "open") {
    const accept = mode === "tool" ? formats.value : ".pdf"
    const files = Array.from(list ?? []).filter((f) =>
      accept.split(",").some((ext) => f.name.toLowerCase().endsWith(ext))
    )
    if (!files.length) {
      dialog.value = "Unsupported file"
      return
    }
    if (mode === "tool") {
      queue.value = [...queue.value, ...files]
      return
    }
    recent.value = [...new Set([...files, ...recent.value])]
    if (mode === "folder") go("home")
    else open(files[0])
  }
  function picked(event: Event) {
    const input = event.target as HTMLInputElement
    select(
      input.files,
      input === folder.value
        ? "folder"
        : input.dataset.mode === "tool"
          ? "tool"
          : "open"
    )
    input.value = ""
  }
  function shortcuts(event: KeyboardEvent) {
    if (
      event.defaultPrevented ||
      (event.target instanceof Element &&
        event.target.closest("dialog:not(.palette)"))
    )
      return
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "o") {
      event.preventDefault()
      action("open")
      return
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault()
      action("commands")
    }
    if (event.key === "Escape" && !dialog.value && overlay.value)
      discover.value = false
  }
  watch(tool, () => (queue.value = []))
  function connect() {
    // The gallery iframe can first mount before it has a layout width.
    requestAnimationFrame(() => {
      if (overlay.value !== narrow.matches) resize()
    })
    window.addEventListener("hashchange", sync)
    window.addEventListener("keydown", shortcuts)
    narrow.addEventListener("change", resize)
    return () => {
      window.removeEventListener("hashchange", sync)
      window.removeEventListener("keydown", shortcuts)
      narrow.removeEventListener("change", resize)
    }
  }
  return {
    overlay,
    discover,
    dialog,
    current,
    recent,
    file,
    draft,
    showTools,
    editing,
    returnTo,
    theme,
    queue,
    picker,
    folder,
    tool,
    documentName,
    heading,
    panels,
    go,
    action,
    choose,
    open,
    create,
    resume,
    select,
    picked,
    connect,
  }
}
