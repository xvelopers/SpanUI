import "@angular/compiler"
import { bootstrapApplication } from "@angular/platform-browser"
import { provideZonelessChangeDetection } from "@angular/core"
import { App } from "./App"
import "./widgets.css"
import "./style.css"
import "./shell.css"

bootstrapApplication(App, { providers: [provideZonelessChangeDetection()] })
