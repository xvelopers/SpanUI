import "@fontsource-variable/figtree"
import { h } from "vue"
import { ArrowLeft, Plus } from "@lucide/vue"
import { observe, register } from "./elements"
import { preferences } from "./preferences"
import { createWorkspace } from "./workspace"
import TitleBar from "./TitleBar.vue"
import WorkspaceRail from "./WorkspaceRail.vue"
import Welcome from "./Welcome.vue"
import Discover from "./Discover.vue"
import WorkspaceDialog from "./WorkspaceDialog.vue"
import CommandPalette from "./CommandPalette.vue"
import NewDocument from "./NewDocument.vue"
import ToolPage from "./ToolPage.vue"
import DocumentView from "./DocumentView.vue"
import SettingsPage from "./SettingsPage.vue"

const {
  current,
  editing,
  documentName,
  heading,
  file,
  draft,
  overlay,
  discover,
  dialog,
  recent,
  tool,
  queue,
  picker,
  folder,
  panels,
  showTools,
  theme,
  returnTo,
  action,
  go,
  choose,
  open,
  resume,
  create,
  select,
  picked,
  connect,
} = createWorkspace()
const toggle = () => {
  discover.value = !discover.value
}
const close = () => {
  dialog.value = ""
}
const hide = () => {
  discover.value = false
}
register({
  back: () => h(ArrowLeft),
  plus: () => h(Plus),
  rail: () =>
    h(WorkspaceRail, {
      active:
        editing.value && showTools.value
          ? "editor"
          : current.value === "settings"
            ? "settings"
            : "",
      onAction: action,
    }),
  titlebar: () =>
    h(TitleBar, {
      discover: discover.value,
      onAction: action,
      onToggle: toggle,
    }),
  settings: () =>
    h(SettingsPage, {
      recent: recent.value.length,
      onClear: () => {
        recent.value = []
      },
      onToggle: toggle,
    }),
  new: () => h(NewDocument, { onCreate: create }),
  tool: () =>
    tool.value
      ? h(ToolPage, {
          key: current.value,
          tool: tool.value,
          files: queue.value,
          onChoose: () => choose("tool"),
          onUpdate: (files: File[]) => {
            queue.value = files
          },
          onOpen: open,
        })
      : h("div"),
  document: () =>
    h(DocumentView, {
      key: current.value + editing.value,
      file: editing.value ? undefined : file.value,
      tools: showTools.value,
      draft: draft.value,
      "onUpdate:tools": (value: boolean) => {
        showTools.value = value
      },
      onHome: () => go("home"),
      onEdit: () => go("editor"),
      onSettings: () => go("settings"),
    }),
  welcome: () =>
    h(Welcome, { recent: recent.value, onAction: action, onOpen: open }),
  discover: () => h(Discover, { onAction: action, onClose: hide }),
  commands: () => h(CommandPalette, { onAction: action, onClose: close }),
  dialog: () =>
    h(WorkspaceDialog, {
      key: dialog.value,
      title: dialog.value,
      recent: recent.value,
      onAction: action,
      onClose: close,
      onOpen: open,
    }),
})
export const workspace = {
  ...observe(
    () => ({
      route: current.value,
      editing: editing.value,
      heading: heading.value ?? "",
      tool: !!tool.value,
      document:
        editing.value || (current.value === "view" && !!documentName.value),
      resume:
        !!draft.value &&
        (current.value !== "view" || !!file.value) &&
        current.value !== "settings",
      overlay: overlay.value && discover.value,
      discover: discover.value,
      dialog:
        dialog.value === panels.commands
          ? "commands"
          : dialog.value
            ? "dialog"
            : "",
      theme: preferences.theme.toLowerCase(),
      colors: theme.value,
    }),
    (root) => {
      picker.value = root.querySelector<HTMLInputElement>("#picker")!
      folder.value = root.querySelector<HTMLInputElement>("#folder")!
      folder.value.setAttribute("webkitdirectory", "")
      return connect()
    }
  ),
  picked,
  resume,
  hide,
  back() {
    go(current.value === "settings" ? returnTo.value : "home")
  },
  open() {
    action("open")
  },
  drop(event: DragEvent) {
    event.preventDefault()
    select(event.dataTransfer?.files ?? null, tool.value ? "tool" : "open")
  },
}
