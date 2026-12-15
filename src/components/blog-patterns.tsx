import { useFramework } from "./framework-provider"
import { frameworks } from "@spanui/frameworks"
import { StandaloneExample } from "./standalone-preview"
import type { loadDemo } from "./comparison-guide"
import { Experiment, BlogCode } from "./blog-demos"
import Link from "./site-link"

export function Modern() {
  return (
    <>
      <p>
        Start with a settings card containing a checkbox and a label. Try it on
        a narrow phone, in a desktop sidebar, with a keyboard and with a long
        project name. Those four tests give us a reason to use each of these CSS
        features.
      </p>
      <h2>Show what just changed</h2>
      <Experiment name="modern" />
      <p>
        <strong>
          1. <code>:has()</code>
        </strong>{" "}
        lets a parent respond to its contents. Check the box and watch the card
        border. The input already stores the state, so you can skip a separate
        selected class.
      </p>
      <p>
        <strong>
          2. <code>color-mix()</code>
        </strong>{" "}
        makes a subtle selected background from the same accent as the border.
        Mix a small amount into the surface color, then check contrast in both
        themes.
      </p>
      <p>
        <strong>
          3. <code>:focus-visible</code>
        </strong>{" "}
        adds a ring when the browser determines focus needs a visible indicator.
        Tab back to the checkbox and check that the ring clears the check mark.
      </p>
      <h2>Make room for real content</h2>
      <p>
        <strong>
          4. <code>min()</code>
        </strong>{" "}
        caps the card width. Try <code>inline-size: min(100%, 28rem)</code> with
        border-box sizing so padding fits inside the available space.
      </p>
      <p>
        <strong>
          5. <code>clamp()</code>
        </strong>{" "}
        gives padding a lower and upper limit. Use{" "}
        <code>clamp(12px, 3vw, 24px)</code> when you want the gap to grow with
        the viewport.
      </p>
      <p>
        <strong>6. Container queries</strong> let the label move above its
        description when the panel shrinks. Try dragging the slider in the{" "}
        <Link href="/blog/dashboard-without-tailwind">dashboard demo</Link>.
      </p>
      <p>
        <strong>7. Logical properties</strong> follow writing direction. Set{" "}
        <code>padding-inline-start</code> for a leading icon and try{" "}
        <code>dir="rtl"</code> on the card.
      </p>
      <h2>Polish the edges</h2>
      <p>
        <strong>
          8. <code>text-wrap: balance</code>
        </strong>{" "}
        redistributes words in short headings. Test a title that leaves one word
        stranded on a second line.
      </p>
      <p>
        <strong>
          9. <code>accent-color</code>
        </strong>{" "}
        tints a native checkbox. Leave its default appearance intact so the
        browser still draws the check mark.
      </p>
      <p>
        <strong>
          10. <code>prefers-reduced-motion</code>
        </strong>{" "}
        lets you reserve an optional transition for readers who are comfortable
        with motion. Keep the final selected state visible either way.
      </p>
      <BlogCode file="motion.css" />
      <p>
        Compare the{" "}
        <Link href="/docs/components/html/checkbox">HTML checkbox</Link> with
        your version. Switch off each enhancement in developer tools. Can you
        still find the control, see its state and operate it?
      </p>
    </>
  )
}

export function Dashboard() {
  return (
    <>
      <p>
        The numbers on a project dashboard often appear twice. A manager sees a
        full report, while a designer sees the same summary beside an editor.
        Both views can occupy the same browser window. A viewport breakpoint
        alone can’t tell you how much room each summary has.
      </p>
      <h2>Resize the report</h2>
      <p>
        Move the slider until the three cards stack. The viewport stays the same
        size. On a small screen, the report may already be narrower than the
        breakpoint at its maximum width.
      </p>
      <Experiment name="dashboard" />
      <h2>Measure the space the cards actually need</h2>
      <p>
        Start with the longest label. Allow roughly 9rem for a card including
        its padding. Three cards need 27rem and two half-rem gaps bring the
        total to 28rem. That gives the layout a breakpoint you can explain and
        adjust when the labels change.
      </p>
      <BlogCode file="dashboard.css" />
      <p>
        The outer report supplies the size. Its child grid responds to it. Put
        the query on a descendant so the element you’re resizing doesn’t have to
        measure itself. The{" "}
        <a href="https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries">
          MDN container query guide
        </a>{" "}
        also shows how to name a container in nested layouts.
      </p>
      <h2>Test the uncomfortable cases</h2>
      <p>
        Replace “In review” with a longer translated label, increase the text
        size, and try a five-digit metric. Let labels wrap before you reduce the
        type size. If the total disappears or the cards begin to overlap, move
        the breakpoint up.
      </p>
      <p>
        For a larger example, open{" "}
        <Link href="/templates#bloom-studio">Bloom Studio</Link>. Collapse its
        sidebar and compare the width available to the metrics and the project
        list. Each region can make its own layout decision.
      </p>
    </>
  )
}

const toggles = [
  [
    "React",
    "https://react.dev/reference/react/useState",
    "The click handler passes an updater to the state setter. React supplies the previous value.",
    "Pin.tsx",
  ],
  [
    "Vue",
    "https://vuejs.org/guide/essentials/reactivity-fundamentals.html",
    "Vue unwraps the ref in the template. In the script, you would read and write pinned.value.",
    "Pin.vue",
  ],
  [
    "Svelte",
    "https://svelte.dev/docs/svelte/$state",
    "Svelte 5 tracks assignments to state created with the $state rune. The event handler can assign the new boolean directly.",
    "Pin.svelte",
  ],
  [
    "Angular",
    "https://angular.dev/guide/signals",
    "Read the signal by calling it in the template. Keep the update in a component method so it’s easy to call from another control.",
    "pin.ts",
  ],
] as const

export function Frameworks() {
  return (
    <>
      <p>
        Take a familiar interaction. A reader pins a project, then presses the
        same button to unpin it. The label stays the same and{" "}
        <code>aria-pressed</code> reports the current state. How much does that
        change when you switch frameworks?
      </p>
      <Experiment name="frameworks" />
      <p>
        Use this rule with each version. The browser handles keyboard activation
        because the control is a real button. The framework updates the
        attribute and CSS provides the visual state.
      </p>
      <BlogCode file="toggle.css" />
      {toggles.map(([name, url, copy, file]) => (
        <section key={name}>
          <h2>{name}</h2>
          <p>
            {copy} See the <a href={url}>{name} state guide</a>.
          </p>
          <BlogCode file={file} />
        </section>
      ))}
      <h2>Where should the state live?</h2>
      <p>
        Local state is enough for the demo. When a project appears in both a
        list and a detail panel, store the pinned value alongside its project ID
        and let both buttons read it. Otherwise one button can show a pinned
        project while the other still offers to pin it.
      </p>
      <p>
        Try the same interaction in the{" "}
        <Link href="/docs/components/react/toggle">SpanUI toggle</Link>. Use the
        framework selector to compare component code and the standalone
        examples.
      </p>
    </>
  )
}

export function Native() {
  return (
    <>
      <p>
        A project invitation needs two controls. One reveals who can see the
        project. The other opens a focused invitation preview. They both reveal
        content, but only one should temporarily block interaction with the rest
        of the page.
      </p>
      <h2>Try it with a keyboard</h2>
      <p>
        Tab to the question and press Space. Expand and collapse it, then move
        to View invitation and press Enter. Press Escape inside the dialog and
        check where focus returns.
      </p>
      <Experiment name="native" />
      <h2>Keep short explanations inline</h2>
      <p>
        Use <code>details</code> with a descriptive <code>summary</code> for
        information someone may want to skip. The summary acts as the control,
        and the browser maintains the expanded state. A label like “Who can see
        this project?” gives the reader a reason to open it.
      </p>
      <BlogCode file="disclosure.html" />
      <h2>Choose where focus starts</h2>
      <p>
        Call <code>showModal()</code> when the preview should take over the
        interaction. The browser makes the rest of that document inert. Give the
        dialog a visible heading, reference it with <code>aria-labelledby</code>{" "}
        and choose a sensible focus target. The Close button is the first
        focusable control here, so the browser focuses it when the dialog opens.
      </p>
      <p>
        The close button sits in a form with <code>method="dialog"</code>.
        Submitting that form dismisses the dialog locally. The invitation stays
        on the page and the user can open it again.
      </p>
      <h2>Check the complete interaction</h2>
      <p>
        Try closing with the button as well as Escape. Verify that focus returns
        to the opener and that long content remains reachable when zoomed in.
        The example runs inside its own frame, so the modal blocks just the
        demo. Test the final version in the document where it will live.
      </p>
      <p>
        See the MDN guides for{" "}
        <a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details">
          details
        </a>{" "}
        and{" "}
        <a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog">
          dialog
        </a>
        , then try the{" "}
        <Link href="/docs/components/html/dialog">SpanUI HTML dialog</Link>.
      </p>
    </>
  )
}

export function Updates({
  examples,
}: {
  examples: (Awaited<ReturnType<typeof loadDemo>> & { id: string })[]
}) {
  const { framework } = useFramework()
  const label = frameworks[framework].label
  const demo = examples.find((example) => example.id === framework)!
  return (
    <>
      <p>
        The <Link href="/templates">template gallery</Link> now offers React,
        Vue, Svelte, Angular and plain HTML downloads for both Bloom Studio and
        FoldPDF. Choose a framework above either template to change both
        previews and their ZIP links.
      </p>
      <h2>Try a component first</h2>
      <p>
        This switch uses the {label} example. Change the framework in the site
        header and try it again. The{" "}
        <Link href={"/docs/components/" + framework + "/switch"}>
          {label} switch guide
        </Link>{" "}
        includes the source and copy options.
      </p>
      <StandaloneExample key={demo.src} {...demo} highlight />
      <h2>What’s inside the ZIP?</h2>
      <p>
        Open <code>preview.html</code> in any version for an offline snapshot.
        For the HTML version, edit <code>index.html</code> and{" "}
        <code>main.js</code> directly. For a framework project, open a terminal
        in the extracted folder and use Node.js 24 to run the development
        server.
      </p>
      <BlogCode file="terminal.sh" />
      <p>
        Vue projects include the original screens. In the other versions, the
        app shell and navigation use the selected technology. Shared screens
        such as the project editor are custom elements with a bundled Vue
        runtime. To change one, edit its Vue source in <code>widgets-src</code>,
        then run <code>npm install</code> and <code>npm run build</code> inside
        that directory.
      </p>
      <h2>Two things to try</h2>
      <p>
        In <Link href="/templates#bloom-studio">Bloom Studio</Link>, open a
        project and rearrange its sections. In{" "}
        <Link href="/templates#fold-pdf">FoldPDF</Link>, create a blank document
        and try the drawing tools. File processing screens are interface demos.
        Save your work before switching frameworks because the previews restart.
      </p>
    </>
  )
}
