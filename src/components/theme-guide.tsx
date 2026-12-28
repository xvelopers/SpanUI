import { useState } from "react"
import { LayoutGrid } from "lucide-react"
import { frameworks } from "@spanui/frameworks"
import { Button } from "@spanui/react/button"
import { styles } from "@/lib/create-theme"
import { themeSetup } from "@/lib/theme-setup"
import { StyleGallery, StyleLink } from "./create-style-picker"
import { useFramework } from "./framework-provider"
import { Sample } from "./quick-start"
import Link from "./site-link"
import "./theme-guide.css"

export default function ThemeGuide() {
  const { framework } = useFramework()
  const { label } = frameworks[framework]
  const { entry, code } = themeSetup[framework]
  const [open, setOpen] = useState(false)
  const file =
    framework === "html" ? "spanui/theme.css" : "src/spanui/theme.css"

  return (
    <>
      <p>
        Run <code>npx spanui@latest add theme</code> to install Default or{" "}
        <code>npx spanui@latest add theme/breeze</code> to install Breeze.
        Both include local fonts and connect the stylesheet when the CLI
        recognizes the app entry. The theme applies to the whole page.
        For a custom theme, follow the steps below.
      </p>
      <div className="theme-gallery-heading">
        <h2>1. Choose a style</h2>
        <Button
          variant="outline"
          size="sm"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          <LayoutGrid aria-hidden="true" />
          All {styles.length} styles
        </Button>
      </div>
      <div data-not-typeset className="theme-previews">
        {(["Default", "Terminal", "Pixel"] as const).map((style) => (
          <StyleLink
            key={style}
            id={"guide-" + style}
            style={style}
            framework={framework}
          />
        ))}
      </div>
      {open && (
        <StyleGallery framework={framework} close={() => setOpen(false)} />
      )}
      <p>
        Pick a preview to customize it in{" "}
        <Link href={"/create?framework=" + framework}>SpanUI Create</Link>. On
        mobile, tap <strong>Customize</strong> to edit the style.
      </p>
      <h2 id="export">2. Save the CSS</h2>
      <div className="theme-files">
        <div>
          <p>
            Choose <strong>Get Code</strong> → <strong>Copy CSS</strong> and
            paste it into <code>{file}</code>. Use a font your app already loads
            or choose <strong>System</strong>.
          </p>
          <p>
            Need the font files? Choose <strong>Download ZIP</strong> and put{" "}
            <code>fonts/</code> beside <code>theme.css</code> in your project.
          </p>
        </div>
        <pre data-not-typeset>{`${framework === "html" ? "project" : "src"}/
├── ${entry.split("/").pop()}
└── spanui/
    ├── theme.css
    └── fonts/`}</pre>
      </div>
      <h2 id="setup">3. Apply the theme in {label}</h2>
      <p>
        {framework === "html" ? (
          <>
            Add this line inside <code>&lt;head&gt;</code> in{" "}
            <code>{entry}</code>.
          </>
        ) : framework === "angular" ? (
          <>
            Add this line at the top of <code>{entry}</code>.
          </>
        ) : (
          <>
            Import the stylesheet once in <code>{entry}</code>.
          </>
        )}
      </p>
      <Sample key={framework} code={code} />
      <p>
        Your existing SpanUI components pick up the theme automatically. To
        switch styles, replace <code>theme.css</code> and add any new fonts.
      </p>
      <h2>Custom colors and dark mode</h2>
      <p>
        Set <strong>Appearance</strong> to <strong>System</strong> in Create to
        follow the device theme. To change colors in one section, give its
        parent the <code>workspace</code> class and override the theme
        variables.
      </p>
      <Sample
        code={
          ".workspace {\n  --primary: light-dark(#2563eb, #93c5fd);\n  --primary-foreground: light-dark(white, #0a0a0a);\n}"
        }
      />
      <p>
        If a copied component keeps its own colors, choose{" "}
        <strong>Neutral</strong> in the{" "}
        <Link href={"/standalone/" + framework}>{label} gallery</Link> before
        copying it.
      </p>
    </>
  )
}
