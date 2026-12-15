# SpanUI browser and performance checks

Run these commands from the repository root after [building the exports](README.md#local-development) and starting the docs server. Set `PREVIEW_URL` to change the server under test. The default is `http://127.0.0.1:4000`.

## SpanUI Create

Run `node tools/create-test.mjs` to exercise the editor, preset links, clipboard, mobile controls and framework previews. The test checks the contents of all five framework ZIP downloads. The production suite repeats it against the prerendered site so shared links are checked on a fresh page load.

## Component parity

`npm run test:parity` checks the React, Vue, Svelte, Angular and HTML previews in Chrome. Run `npm run test:parity -- --standalone` to substitute the single-file React, Vue, Svelte and Angular exports. HTML previews include the plain JavaScript directly. The production suite runs the default check against the static build.

Run `npm run test:browser-examples` against the local preview to verify every HTML, Svelte and Angular variant, its ZIP and the two copy modes. The suite also checks Accordion deep links, grouped Select options and initial Number Field values. Define shared examples in [browser-examples.mjs](browser-examples.mjs). Each component needs at least one named example in addition to the overview.

Angular previews compile with strict AOT template checking. Run `npm run typecheck:svelte` to validate the generated Svelte components and examples. Run `node tools/native-test.mjs` after generation to compare the downloadable demo ZIPs to the compiled fixtures and mount parent components with reactive form controls and dialogs.

Every main preview must load its shared CSS, follow the light and dark color schemes and fit at 320px and 768px. For examples with matching states, the suite also compares computed colors, typography, borders and spacing. Example content and variants can differ between frameworks.

The interaction checks cover keyboard navigation, selection, one-time codes and focus restoration. Chrome touch emulation at 390px checks Segmented Control, Select and Dialog in dark mode.

## Browser checks

```sh
node node_modules/playwright-core/cli.js install firefox webkit
node tools/browser-check.mjs
node tools/browser-check.mjs --standalone
node tools/browser-check.mjs --mobile
node tools/browser-check.mjs --mobile --standalone
```

Set `BROWSER` to `chrome` (default), `firefox` or `webkit`. Use the mobile flag with Chrome or WebKit. It enables touch at 390 × 840 and taps the dialog trigger and Select option. Firefox uses the desktop checks. The standalone flag substitutes local scripts built from the single-file exports, so generate them from the same revision as the site.

The review on 12 December 2026 used Chrome 158.0.8127.109, Firefox 162.0 and Playwright WebKit 27.2 on Windows. The sample covers React and Vue dialog focus and Escape, nested menu navigation, Select, dark mode, reduced motion, invalid and valid contact forms, and switching gallery colors.

On 13 December 2026 Chrome 158 mobile emulation passed the dialog, Select, nested menu, contact form and gallery palette checks against the static build for both frameworks and both export formats.

### Accessibility

Set `AXE_PATH` to a local copy of `axe.min.js` to enable axe checks. Chrome also inspects the accessibility tree for the invalid field description and assertive alert role. The review used axe-core 4.10.3 with WCAG 2.0 and 2.1 A/AA tags. The inactive framework tab had 4.34:1 contrast on its muted background. After the color adjustment, the sampled gallery, dialog, dark Select, nested menu and invalid form had no reported violations in either framework.

Manual checks still needed:

- [ ] In macOS Safari and iOS Safari, select a non-default option, dismiss nested overlays and check focus return. Repeat on Android Chrome.
- [ ] With VoiceOver or NVDA, submit an empty form. Confirm the field name and error are announced, then correct the field and verify the success message. Check the dialog name and submenu state as well.

## Dynamic collections

On 13 December 2026 the initial tests reproduced both defects in React and Vue, in both standalone and modular files.

- **Tabs** captured buttons and panels at mount. New tabs had no handlers and keyboard navigation used the old order. The shared helper now rechecks owned tabs and panels, skips disabled controls, preserves selection across reordering and restores focus after removal. A separate Vue regression covered moving the focused tab from last to first. Nested tab lists keep independent selections.
- **Command** captured options at mount. Typing before results arrived could leave Enter pointing at a removed option. The shared helper now reapplies the current filter when results change, clears stale active descendants and delegates events to the owning list. Tests check disabled options, grouped results, nested commands and one selection per click.

Run `node tools/collections-test.mjs` after generation. All eight cases passed in each of Chrome 158.0.8127.109, Firefox 162.0 and Playwright WebKit 27.2 on Windows. Set `BROWSER` as described above. Run `npm run test:integration` for the Chrome collection checks and 12 app workflows across both frameworks and export formats.

### Shared behavior pilot

These are UTF-8 bytes of the generated single component files with embedded CSS, before compression. The modular components have the same sizes. The increase includes dynamic collection handling and focus repair.

| Component | Before | After | Change |
| --- | ---: | ---: | ---: |
| React Tabs | 4,753 | 7,162 | +2,409 |
| Vue Tabs | 4,596 | 7,002 | +2,406 |
| React Command | 6,980 | 8,055 | +1,075 |
| Vue Command | 6,814 | 7,889 | +1,075 |

Keep the pilot limited to these two components. Each behavior now has one source file and the generator embeds it in both adapters. No additional runtime package or helper download is required. Review size and behavior again before sharing more controls.

## Gallery performance

Run `node tools/gallery-metrics.mjs` with `PREVIEW_URL` pointing to a local production server. The script opens three fresh Chrome contexts at each viewport. It enters a space into the React gallery search field and waits for the URL to update without removing cards. After 2.5 seconds it records loaded preview documents, network bytes and JavaScript heap after garbage collection. It then verifies filtering still works.

On 13 December 2026 Chrome 158.0.8127.109 on Windows loaded the TanStack build from the local static server with compression and browser caching disabled. The table shows the median of three runs. Other local tests were running at the same time. Transfer and heap use decimal MB. First interaction measures the time from navigation until the first filter updates the URL.

| Viewport | Transfer | Loaded previews | JS heap | First interaction |
| --- | ---: | ---: | ---: | ---: |
| 1366 × 840 | 3.18 MB | 9 | 12.64 MB | 271 ms |
| 390 × 840 | 1.52 MB | 3 | 9.40 MB | 232 ms |

### Earlier measurements

The server setup changed, so the two tables do not isolate the effect of the framework migration. These historical medians predate the TanStack migration. They came from isolated webpack builds of the gallery and its shared layouts. Both builds used the same local server configuration, disabled browser cache and no network throttling. MB uses decimal units. Heap measures JavaScript memory only. First interaction measures navigation through the first successful filter URL change.

| Viewport | Version | Transfer | Loaded previews | JS heap | First interaction |
| --- | --- | ---: | ---: | ---: | ---: |
| 1366 × 840 | Before | 2.82 MB | 21 | 48.94 MB | 843 ms |
| 1366 × 840 | After | 1.43 MB | 9 | 13.20 MB | 717 ms |
| 390 × 840 | Before | 1.64 MB | 9 | 46.78 MB | 843 ms |
| 390 × 840 | After | 0.71 MB | 3 | 9.92 MB | 441 ms |

The gallery fetches component text when copied and mounts previews within 480 px of the viewport. Visited previews stay mounted so scrolling back preserves interactions. Memory can still grow as someone browses the entire catalog. Timing varies with machine load. Repeat on the deployed site before making public performance claims.

## Public URLs

Run `node tools/site-urls-test.mjs` to check the robots sitemap reference, every sitemap origin, representative canonical links, intentional redirects and missing documentation. Add `--all` to request every sitemap page. When testing a local build configured for a public domain, set `VITE_SITE_URL` to that expected origin and `PREVIEW_URL` to the local listener.

On 13 December 2026 the static production run checked the canonical links on all 312 local sitemap URLs. The generator and Vite development server share the alias list in `src/lib/paths.ts`. Static hosting must apply the generated `_redirects` rules. The browser check in `static-site-test.mjs` also exercises a query-bearing redirect, gallery deep link, navigation, static syntax highlighting and theme persistence. Public deployment still needs verification.
