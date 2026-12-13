# SpanUI TODO

The original task numbers are preserved from the 12 December 2026 review. For each component fix, add a failing regression test first, rebuild the exports, then verify both single-file and modular copies.

## Release checklist

- [ ] Connect the Git remote and verify the first hosted [release workflow](.github/workflows/spanui.yml) on a clean Linux runner.
- [x] Build for [spanui.com](https://spanui.com) and publish `dist/client/` with directory indexes, redirects and a custom 404. See [static deployment](README.md#static-deployment).

See 09 and 10 for device and screen reader coverage. Recheck 14 against the deployed site after each release.

## P0 — Release blockers

- [x] **01 · Keep Select and form submissions in sync.** In React, initialize a named Select to Amsterdam, select Berlin, then call `setValue` to restore Amsterdam. Check that the label, `form.values`, `FormData` and submit callback agree after each change and reset. Cover both `createForm` and `useForm`, including controlled and uncontrolled usage. Check Vue parity. [Select](components/react/select.tsx) · [Form controller](tools/form-validation.ts)
- [x] **02 · Prevent block styles from breaking other components.** Render the standalone `login-01` block and a separately copied destructive Button in both mount orders. Its computed colors must match the button rendered alone. Test mounting a second block with different variants. [CSS pruning](tools/block-css.mjs) · [Button](components/react/button.tsx)
- [x] **03 · Support changing Combobox options.** Replace Apple with Pear after mount in React and Vue. Verify click, filtering, arrow keys and Enter select Pear exactly once. Repeat with an initially empty list and a removed active option. [React](components/react/combobox.tsx) · [Vue](components/vue/combobox.vue)
- [x] **04 · Restore application type checking.** Resolve Vue icon imports in the source and generated files. Check the site and the generated React and Vue files after generation. [Site config](vite.config.ts) · [TypeScript scope](tsconfig.json) · [Vue icons](components/vue/icons.ts)
- [x] **05 · Make production builds reproducible.** Verify all required SpanUI sources are included in version control. Provide one documented build command that installs locked dependencies and generates the catalog, previews and downloads before Vite prerenders the site. Build from a clean checkout without cached exports. Verify a React page, a Vue page, a preview, a ZIP, an API JSON file and `/llms-full.txt` on the production server. [App scripts](package.json) · [Generator](tools/build.mjs) · [Workflows](.github/workflows)

The [P0 browser tests](tools/p0-test.mjs) cover 01–03 in both export formats. Run `npm run test:p0` after generating exports. Both type checks in 04 passed with build-time checks enabled.

For 05, the [production build](tools/README.md#production-build) and [smoke tests](tools/production-test.mjs) passed locally from clean sources without cached exports. The [release workflow](.github/workflows/spanui.yml) still needs its first hosted run.

## P1 — Integration and compatibility

- [x] **06 · Repair the gallery test.** Compare complete Sonner icon shapes without assuming one SVG path per icon. Verify all five icons are distinct and the full gallery suite reaches both frameworks. [Gallery test](tools/gallery-test.mjs)
- [x] **07 · Add integration coverage to the release workflow.** Use exported files in small React and Vue apps. Cover dashboard filters and tables, customer edits with asynchronous options, and checkout with conditional fields. Run the P0 regressions alongside existing component, forms, layouts, blocks, pages, gallery and MCP tests. [Test scripts](package.json)
- [x] **08 · Check other dynamic collections.** Exercise Tabs and Command with inserted, removed, reordered, nested and disabled items. Verify focus, selection and keyboard behavior. Record any defects separately. [Defects and regression results](tools/QA.md#dynamic-collections)
- [ ] **09 · Verify browser support.** Test dialogs, popovers, themes and forms in Chrome, Firefox, Safari, iOS Safari and Android Chrome. Publish tested versions and any limitations in the installation guide.
  - Chrome, Firefox, WebKit and the mobile emulation checks passed. Verify macOS Safari, iOS Safari and Android Chrome on devices. [Test notes](tools/QA.md)
- [ ] **10 · Audit accessibility.** Check keyboard-only use, accessible names, focus return, screen reader announcements, contrast and reduced motion. Include validation errors and nested overlays. Record browser and assistive technology used.
  - Keyboard and focus tests, axe and Chrome accessibility tree checks passed for the sampled states. Confirm spoken feedback using a screen reader. [Test notes](tools/QA.md)
- [x] **11 · Preserve framework choice.** Navigate from Vue through Theming or MCP and back to Components, Blocks and Forms. All should still open Vue. Explicit framework URLs must override the saved preference. [Navigation](src/components/spanui-nav.tsx)
- [x] **12 · Verify themed copies.** Check the 17 React files missed by the current CSS insertion pattern. Compare themed previews with pasted code, document any parts that inherit their parent's theme, and verify Neutral preserves the original source. [Preview](src/components/standalone-preview.tsx)

## P2 — Performance, documentation and maintenance

- [x] **13 · Measure gallery performance.** Record production transfer size, loaded iframe count, memory and time to first interaction on desktop and mobile. Test fetching code on demand and mounting previews near the viewport. Keep changes that improve measurements without breaking search, themes or copy. [Gallery](src/components/standalone-gallery.tsx) · [Static build measurements](tools/QA.md#gallery-performance)
- [x] **14 · Check public URLs.** Validate the deployed origin for canonical links, robots and sitemap. Return 404 for unknown documentation paths while preserving intentional redirects. Test valid, legacy and missing links. [Routes](src/lib/paths.ts) · [Site settings](src/lib/config.ts)
  - All 312 local production sitemap pages and the legacy redirects passed after fixing duplicate redirect destinations. Verify the deployed origin using `site-urls-test.mjs --all`. [Test notes](tools/QA.md)
- [x] **15 · Update project documentation.** Introduce SpanUI in the root README. Document prerequisites, clean setup, build, testing, release steps and third-party credits. Link to the [standalone guide](tools/README.md).
- [x] **16 · Reduce duplicated behavior.** Pilot one shared keyboard or positioning helper for React and Vue. Compare behavior and export sizes before expanding the approach. Keep copied files free of additional runtime packages. [Export sizes](tools/QA.md#shared-behavior-pilot)
- [x] **17 · Assess separation from the upstream repository.** Inventory dependencies on the original registry, MDX content, themes and build scripts. Estimate migration work and record a decision before moving code. [Migration notes](tools/SEPARATION.md)

## Verification

Run the following commands at the repository root with Node.js 24 and Chrome installed.

```sh
npm run build:spanui
npm run typecheck
npm test
npm run test:production
```

After editing components or templates, run `npm run generate` to refresh previews, downloads and agent files. For focused checks use `npm run test:p0` and `npm run test:integration`. The [testing guide](tools/QA.md) covers browser and accessibility checks.

For 14, set both `VITE_SITE_URL` and `PREVIEW_URL` to the deployed origin and run `node tools/site-urls-test.mjs --all`.
