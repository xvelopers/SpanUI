interface WorkspacePage {
  route: string
  editing: boolean
  heading: string
  tool: boolean
  document: boolean
  resume: boolean
  overlay: boolean
  discover: boolean
  dialog: string
  theme: string
  colors: Record<string, string>
}

export const workspace: {
  snapshot(): WorkspacePage
  connect(root: HTMLElement, update: (page: WorkspacePage) => void): () => void
  back(): void
  open(): void
  resume(): void
  hide(): void
  picked(event: Event): void
  drop(event: DragEvent): void
}
