import { comparisons } from "../../components/navigation.ts"

type ArticleInfo = {
  href: string
  title: string
  description: string
  category: string
  minutes: number
  art: string
}

// Existing tutorials and comparisons retain their published canonical URLs.
export const blogPaths = [
  {
    href: "/blog/whats-next-in-css",
    title: "What’s next in CSS?",
    description:
      "Three ideas changing how we build interfaces, from layouts that pack themselves to functions that run in the browser.",
    category: "CSS Next",
    minutes: 3,
    art: "future",
  },
  {
    href: "/blog/css-grid-lanes",
    title: "CSS Grid Lanes for masonry layouts",
    description:
      "Turn a rigid grid into a gallery of mixed-height cards and keep a predictable fallback.",
    category: "CSS Next",
    minutes: 3,
    art: "lanes",
  },
  {
    href: "/blog/css-custom-functions",
    title: "CSS custom functions and the case for Sass",
    description:
      "Build a spacing scale with @function and see which calculations belong in your build.",
    category: "CSS Next",
    minutes: 3,
    art: "functions",
  },
  {
    href: "/blog/css-anchor-positioning",
    title: "Build a tooltip with CSS anchor positioning",
    description:
      "Keep a hint attached to its trigger, even when the button moves or the viewport shrinks.",
    category: "Tutorials",
    minutes: 3,
    art: "anchor",
  },
  {
    href: "/blog/modern-css-features",
    title: "10 CSS features for everyday interface work",
    description:
      "A practical checklist for cards, readable text, keyboard focus and compact controls.",
    category: "UI Design",
    minutes: 4,
    art: "modern",
  },
  {
    href: "/blog/dashboard-without-tailwind",
    title: "Build a responsive dashboard without Tailwind",
    description:
      "Make the same metric cards work in a full-width report and a narrow sidebar.",
    category: "Tutorials",
    minutes: 3,
    art: "dashboard",
  },
  {
    href: "/blog/react-vue-svelte-angular",
    title: "One toggle in React, Vue, Svelte and Angular",
    description:
      "Compare how four frameworks store state, handle clicks and expose a pressed button to assistive technology.",
    category: "Frameworks",
    minutes: 4,
    art: "frameworks",
  },
  {
    href: "/blog/accessible-native-html",
    title: "Accessible components with native HTML",
    description:
      "Try a disclosure and a modal dialog using just a keyboard. See what the browser handles for you.",
    category: "UI Design",
    minutes: 3,
    art: "native",
  },
  {
    href: "/blog/five-frameworks",
    title: "SpanUI templates now come in five versions",
    description:
      "Explore Bloom Studio and FoldPDF in React, Vue, Svelte, Angular and HTML. Here’s what you’ll find in each download.",
    category: "Changelog",
    minutes: 2,
    art: "updates",
  },
] as const satisfies readonly ArticleInfo[]

export const posts = [
  ...blogPaths,
  {
    ...comparisons.overview,
    description:
      "Compare installation, CSS and dependencies with a working React carousel.",
    category: "Comparisons",
    minutes: 3,
    art: "compare",
  },
  {
    ...comparisons.modest,
    description:
      "Try a sortable table and compare two ways to style an existing HTML page.",
    category: "Comparisons",
    minutes: 3,
    art: "modest",
  },
  {
    ...comparisons.react,
    description:
      "Copy a React dialog with plain CSS, then test how it handles focus and dismissal.",
    category: "Frameworks",
    minutes: 3,
    art: "react",
  },
  {
    ...comparisons.vue,
    description:
      "Connect a Vue switch to a ref and customize its appearance with a CSS variable.",
    category: "Frameworks",
    minutes: 3,
    art: "vue",
  },
] as const satisfies readonly ArticleInfo[]

export type Post = (typeof posts)[number]
export type Story = Post["art"]
