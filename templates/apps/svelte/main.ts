import { mount } from "svelte"
import App from "./App.svelte"
import "./widgets.css"
import "./style.css"
import "./shell.css"
mount(App, { target: document.getElementById("app")! })
