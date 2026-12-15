interface StudioPage {
  route: string
  title: string
  detail: boolean
  split: boolean
  tasks: number
}

export const studio: {
  snapshot(): StudioPage
  connect(root: HTMLElement, update: (page: StudioPage) => void): () => void
  search(): void
  tasks(): void
}
