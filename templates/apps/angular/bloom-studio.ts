import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  computed,
  signal,
  inject,
  ElementRef,
} from "@angular/core"
import { studio } from "./widgets"
import template from "./App.html?raw"

const screens: Record<string, string> = {
  Dashboard: "dashboard",
  Projects: "projects",
  Teams: "teams",
  Search: "search",
  Calendar: "calendar",
  "Studio guide": "guide",
}

@Component({
  selector: "#app",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template,
})
export class App {
  readonly studio = studio
  readonly page = signal(studio.snapshot())
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef)
  readonly screen = computed(() => {
    const page = this.page()
    return page.detail ? "detail" : (screens[page.title] ?? "records")
  })
  private disconnect?: () => void

  ngAfterViewInit() {
    this.disconnect = studio.connect(
      this.host.nativeElement.querySelector<HTMLElement>(".pl-shell")!,
      (next) => this.page.set(next)
    )
  }
  ngOnDestroy() {
    this.disconnect?.()
  }
}
