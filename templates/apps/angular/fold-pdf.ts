import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  computed,
  signal,
  inject,
  ElementRef,
} from "@angular/core"
import { workspace } from "./widgets"
import template from "./App.html?raw"

@Component({
  selector: "#app",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template,
})
export class App {
  readonly workspace = workspace
  readonly page = signal(workspace.snapshot())
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef)
  readonly screen = computed(() => {
    const page = this.page()
    const settings = page.route === "settings"
    return settings
      ? "settings"
      : page.route === "new"
        ? "new"
        : page.tool
          ? "tool"
          : page.document
            ? "document"
            : "welcome"
  })
  private disconnect?: () => void

  ngAfterViewInit() {
    this.disconnect = workspace.connect(
      this.host.nativeElement.querySelector<HTMLElement>(".pl-shell")!,
      (next) => this.page.set(next)
    )
  }
  ngOnDestroy() {
    this.disconnect?.()
  }
}
