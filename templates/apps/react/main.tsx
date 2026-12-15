import { createRoot } from "react-dom/client"
import App from "./App"
import "./widgets.css"
import "./style.css"
import "./shell.css"

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "span-widget": { name: string }
    }
  }
}

createRoot(document.getElementById("app")!).render(<App />)
