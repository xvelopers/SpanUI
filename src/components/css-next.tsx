import { Experiment, BlogCode } from "./blog-demos"
import Link from "./site-link"

export function Future() {
  return (
    <>
      <p>
        Imagine a photo gallery with uneven cards, a menu that needs to stay
        beside a moving button, and a spacing scale that changes with the theme.
        Before adding a JavaScript helper or a build step, try these three CSS
        features.
      </p>
      <h2>Which features can your browser use?</h2>
      <p>
        CSS evolves in{" "}
        <a href="https://www.w3.org/TR/css-2025/#css-levels">
          independent modules
        </a>
        . A browser can understand one new layout rule while another is still
        experimental. This check runs against the browser you’re using right
        now.
      </p>
      <Experiment name="future" />
      <p>
        “Recognized” means the parser accepts the declaration. You still need to
        try the interaction. A browser can parse a positioning rule and still
        clip your menu inside a scrolling panel.
      </p>
      <h2>1. Pack cards into the available space</h2>
      <p>
        In a regular grid, the tallest card sets the height of its row. With{" "}
        <Link href="/blog/css-grid-lanes">grid lanes</Link>, a shorter card can
        have a neighbor directly below it. That makes a big difference for a
        gallery mixing portraits and landscapes. For a pricing table, keep the
        aligned rows so people can compare features across columns.
      </p>
      <h2>2. Attach a hint to its trigger</h2>
      <p>
        A tooltip needs the position of its button. Anchor positioning lets you
        describe that relationship in the stylesheet. Move the button in the{" "}
        <Link href="/blog/css-anchor-positioning">shipping tooltip demo</Link>{" "}
        and watch where the hint lands. You still decide when it opens, how it
        closes and what happens at an edge.
      </p>
      <h2>3. Calculate a value where it’s used</h2>
      <p>
        A compact toolbar and a full-size form can call the same spacing
        function with different base units. The function reads the local value
        of a custom property. Try changing the base unit in the{" "}
        <Link href="/blog/css-custom-functions">CSS function experiment</Link>.
      </p>
      <h2>Start with a working fallback</h2>
      <BlogCode file="fallback.css" />
      <p>
        Turn off the enhancement and tab through the gallery. If the sequence
        still makes sense and every card is readable, you have a useful
        baseline. Repeat the test with the enhancement enabled. The difference
        between the two layouts is exactly what you’re shipping.
      </p>
    </>
  )
}

export function Lanes() {
  return (
    <>
      <p>
        Put a portrait, a panorama and a square photo in the same grid row. The
        panorama leaves a wide strip of empty space below it. For a gallery of
        independent photos, the next item could fit there instead.
      </p>
      <h2>Compare the two layouts</h2>
      <p>
        Watch card 4 as you switch layouts. In a regular grid it begins the
        second row, underneath card 1. In a three-lane layout it fits below the
        shorter card 2. The numbers always follow document order.
      </p>
      <Experiment name="lanes" />
      <p>
        The switch stays disabled if your browser doesn’t recognize{" "}
        <code>grid-lanes</code>. The{" "}
        <a href="https://drafts.csswg.org/css-grid-3/">
          CSS Grid Level 3 draft
        </a>{" "}
        describes the placement algorithm. Treat its syntax as experimental and
        retest before shipping.
      </p>
      <h2>Keep the column definition</h2>
      <BlogCode file="gallery.css" />
      <p>
        Browsers ignore an unrecognized second value for <code>display</code>.
        The first declaration gives those browsers a working grid. The inner
        minimum keeps the preferred 16rem column from forcing a horizontal
        scrollbar on narrow screens.
      </p>
      <h2>Plan for real images</h2>
      <p>
        Give each image its intrinsic width and height in HTML. Set its CSS
        width to 100% and its height to auto. The browser can reserve space
        before the file arrives, so fewer cards have to move as the page loads.
      </p>
      <h2>Check where focus goes</h2>
      <p>
        Tab through a set of linked cards. Focus follows the links in the
        document, which may take a different path from your eyes. If the cards
        describe a sequence of instructions or a chronological timeline, an
        ordinary grid or list is usually easier to follow.
      </p>
      <p>
        Try varying the text length in a{" "}
        <Link href="/docs/components/react/card">SpanUI card</Link> before you
        settle on a layout. Long titles can change which lane becomes available
        first.
      </p>
    </>
  )
}

export function Functions() {
  return (
    <>
      <p>
        A checkout page uses 8px spacing. Its compact order summary uses 6px.
        Both ask for three units of padding. You could calculate 24px and 18px
        ahead of time, or let the browser work them out where the components
        appear.
      </p>
      <h2>Change the spacing scale</h2>
      <p>
        Drag the slider to change the value of <code>--unit</code>. The purple
        area shows the resulting padding. The example checks the computed
        padding at startup and switches to a plain calculation if the function
        fails.
      </p>
      <Experiment name="functions" />
      <h2>What does a custom function buy you?</h2>
      <BlogCode file="spacing.css" />
      <p>
        The function takes a number and returns a length. Its name begins with
        two hyphens. When a panel sits inside the summary, the inherited unit
        changes and the result follows. The{" "}
        <a href="https://drafts.csswg.org/css-mixins-1/">CSS Functions draft</a>{" "}
        explains parameter types and how variables are resolved.
      </p>
      <h2>When would you keep Sass?</h2>
      <p>
        Use a{" "}
        <a href="https://sass-lang.com/documentation/at-rules/function/">
          Sass function
        </a>{" "}
        for work you can finish while compiling, such as looking up a value in a
        design token map. If your application already generates hundreds of
        utility classes from that map, a browser function alone won’t generate
        those selectors.
      </p>
      <p>
        For a single calculation, <code>padding: calc(var(--unit) * 3)</code> is
        easier to read. A named function earns its place when several components
        share a formula that could change, such as a minimum button height plus
        a density adjustment.
      </p>
      <h2>Watch for invalid computed values</h2>
      <p>
        A variable can become invalid after the cascade has picked a winning
        declaration. An earlier declaration may no longer be available as a
        fallback. The demo checks the actual result before keeping its enhanced
        class. Try the same test with a missing unit and inspect the computed
        style.
      </p>
      <p>
        Explore the <Link href="/docs/theming">SpanUI theme variables</Link> to
        find values you can already change without a build step.
      </p>
    </>
  )
}

export function Anchor() {
  return (
    <>
      <p>
        A shipping estimate fits in a short hint beside a button. It needs to
        stay attached when the button moves, remain readable at the edge of a
        panel, and work for someone navigating by keyboard.
      </p>
      <h2>Move the button and focus it</h2>
      <p>
        Hover over Shipping or use Tab to focus it. Press Escape to dismiss the
        hint. Move the button to the right edge and try again. The text below
        the example tells you which positioning method your browser chose.
      </p>
      <Experiment name="anchor" />
      <h2>Give the button an anchor name</h2>
      <BlogCode file="tooltip.css" />
      <p>
        The button supplies the reference box. The tooltip asks for the space
        above its center. The browser can try the opposite block edge if there
        isn’t enough room. For the right-aligned example, the demo explicitly
        chooses <code>top span-left</code> so the longer label extends inward.
        See the{" "}
        <a href="https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Anchor_positioning/Using">
          MDN anchor positioning guide
        </a>{" "}
        for other placements.
      </p>
      <h2>Separate placement from interaction</h2>
      <p>
        Keep focus on the trigger. Give the tooltip an ID and reference it with{" "}
        <code>aria-describedby</code>. Let the pointer travel onto the hint
        without closing it, and listen for Escape. The{" "}
        <a href="https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/">
          WAI tooltip pattern
        </a>{" "}
        describes this keyboard behavior.
      </p>
      <p>
        The fallback positions the hint relative to a wrapper. That works here
        because the example has space above it. In a scrolling toolbar, test the
        first and last triggers and zoom in. Check that the scrolling container
        doesn’t cut off the hint.
      </p>
      <p>
        For an explanation with a link or a confirmation button, use a{" "}
        <Link href="/docs/components/react/popover">popover</Link> instead. For
        short labels, compare the{" "}
        <Link href="/docs/components/react/tooltip">
          SpanUI tooltip examples
        </Link>
        .
      </p>
    </>
  )
}
