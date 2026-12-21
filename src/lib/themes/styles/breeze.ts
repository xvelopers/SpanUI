import type { StyleDefinition } from "../tokens.ts"

export const Breeze: StyleDefinition = {
  keywords: "pricekit coral pastel dashboard calculator soft raised",
  defaults: {
    base: "Zinc",
    primary: "#fd5b36",
    font: "DM Sans",
    radius: "Medium",
    mode: "Light",
  },
  headingFont: "Bricolage Grotesque",
  tokens: {
    panelBorder: "1px solid var(--border)",
    borderContrast: 12,
    cardRadiusScale: 1.7,
    cardShadow: "0 1px 3px #201c1410",
    buttonHeight: "2.625rem",
    progressHeight: "0.625rem",
  },
  rules: ({ scope, title, button, field, selectedTab }, preset) => {
    const primary = `${scope} .ui-button[data-variant="default"]`
    const outline = `${scope} .ui-button[data-variant="outline"]`
    const enabled = ':not(:disabled, [aria-disabled="true"])'
    const choice = `${scope} :is(.ui-checkbox, .ui-radio-group input[type="radio"])`
    const day = `${scope} .ui-calendar [data-calendar] button:not(.ui-select)`
    const menuItem = `${scope} :is(.ui-dropdown-menu-panel, .ui-context-menu-panel) [role^="menuitem"]`
    const option = `${scope} :is(.ui-select-menu, .ui-combobox, .ui-command) [role="option"]`
    const dialog = `${scope} :is(.ui-dialog-panel, .ui-alert-dialog-panel, .ui-sheet-panel)`
    return `
${scope} {
  --background: light-dark(#fafaf9, #161619);
  ${preset.base === "Zinc" ? "--foreground: light-dark(#202126, #fafafa); --card: light-dark(#ffffff, #222227);" : ""}
  ${preset.primary === "#fd5b36" ? "--primary-foreground: #fff;" : ""}
  --breeze-peach: light-dark(#ffe8db, #472c26);
  --breeze-mint: light-dark(#def6eb, #173b32);
  --breeze-lilac: light-dark(#eee9ff, #362e50);
  --breeze-accent-ink: color-mix(in srgb, var(--primary) 36%, var(--foreground));
  --breeze-panel-radius: min(calc(var(--radius) * 1.4), 1.5rem);
  --breeze-raised: inset 0 1px #ffffff38, 0 2px 3px #43201014;
  --breeze-floating: 0 2px 4px #18141a0a, 0 12px 32px light-dark(#28203217, #0005);
  --sidebar: var(--card);
  --ring: color-mix(in srgb, var(--primary) 75%, var(--foreground));
  --muted: color-mix(in srgb, var(--foreground) 5%, var(--card));
  --secondary: var(--breeze-lilac);
  --secondary-foreground: light-dark(#5740aa, #daceff);
}
${title}, ${scope} :is(h1, h2, h3, .ui-card-title) {
  font-family: var(--font-heading, var(--font-sans));
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1.15;
}
${title} { font-size: 1.3125rem; }
${scope} :is(.ui-label, .ui-badge, .ui-button, .ui-tabs [role="tab"]) {
  font-weight: 630;
}
${scope} .ui-button[data-size="default"] {
  --btn-radius: calc(var(--radius) * 0.9);
}
${button}[data-size="default"] {
  padding-inline: 1.125rem;
  gap: 0.5625rem;
}
${primary} {
  background-clip: border-box;
  border-color: #0001;
}
${primary}:not(:focus-visible, [aria-invalid="true"]) {
  box-shadow: var(--breeze-raised);
}
${primary}:hover${enabled} {
  background-color: color-mix(in srgb, var(--primary) 94%, black);
}
${outline}, ${field} {
  background-color: var(--card);
}
${outline}:not(:focus-visible, [aria-invalid="true"]),
${field}:not(:focus-within, [aria-invalid="true"]) {
  box-shadow: 0 1px 2px #1a1b2006;
}
${outline}:hover${enabled} {
  border-color: color-mix(in srgb, var(--foreground) 30%, var(--card));
}
${button}:active${enabled} { transform: translateY(1px); }
${button}:is(:disabled, [aria-disabled="true"]) {
  opacity: 0.36;
  box-shadow: none;
  transform: none;
}
${scope} :is(.ui-button, .ui-input, .ui-textarea, .ui-select, .ui-switch, .ui-checkbox, [role="tab"]):focus-visible {
  outline: 3px solid color-mix(in srgb, var(--ring) 40%, transparent);
  outline-offset: 1px;
  box-shadow: none;
}
${scope} .ui-avatar {
  background-color: var(--breeze-lilac);
  color: light-dark(#5740aa, #daceff);
}
${scope} .ui-badge[data-variant="default"] {
  background: var(--breeze-peach);
  color: light-dark(#9e361c, #ffbea6);
}
${scope} .ui-alert:not([data-variant="destructive"]) {
  background: var(--breeze-mint);
  border-color: transparent;
}
${scope} .ui-switch:not([data-size="sm"]) { width: 42px; height: 24px; padding: 2px; }
${scope} .ui-switch::before { box-shadow: 0 1px 4px #14141e30; }
${scope} .ui-switch:not([data-size="sm"])::before { width: 18px; height: 18px; }
${scope} .ui-switch:not([data-size="sm"]):checked::before { transform: translateX(18px); }
${scope} .ui-tabs:not([data-variant="line"]) [role="tablist"] {
  background-color: var(--muted);
}
${selectedTab}:not(.ui-tabs[data-variant="line"] *) {
  background-color: var(--card);
  box-shadow: var(--card-shadow);
}
/* Tables and row selection */
${scope} .ui-table:where(:not(.ui-card *)), ${scope} .ui-data-table > .ui-table {
  box-sizing: border-box;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--breeze-panel-radius);
  box-shadow: var(--card-shadow);
}
${scope} .ui-table table, ${scope} .ui-data-table output {
  font-variant-numeric: tabular-nums;
}
${scope} .ui-table thead {
  background: color-mix(in srgb, var(--breeze-peach) 52%, var(--card));
}
${scope} .ui-table :is(td, th) { padding: 0.6875rem 0.75rem; }
${scope} .ui-table :is(th, tfoot), ${scope} .ui-data-table th button { font-weight: 680; }
${scope} .ui-table caption { margin: 0; padding: 0.75rem; border-top: 1px solid var(--border); }
${scope} .ui-table tbody tr:is(:hover, :focus-within, :has([aria-expanded="true"])) {
  background: var(--muted);
}
${scope} .ui-table tbody tr:is([data-state="selected"], :has(.ui-checkbox:checked)) {
  background: var(--accent);
}
${scope} .ui-data-table th[aria-sort]:not([aria-sort="none"]) button,
${scope} .ui-data-table th[aria-sort]:not([aria-sort="none"]) button::after {
  color: var(--breeze-accent-ink);
}
${scope} .ui-data-table footer { gap: 0.5rem; }
${scope} .ui-data-table output { color: var(--muted-foreground); font-weight: 550; }

${choice} {
  width: 1.125rem;
  height: 1.125rem;
}
${scope} .ui-checkbox { border-radius: min(calc(var(--radius) * 0.55), 0.375rem); }
${choice}:not(:checked, .ui-checkbox:indeterminate, [aria-invalid="true"]) {
  background: var(--card);
  border-color: color-mix(in srgb, var(--foreground) 32%, var(--card));
}
${choice}:hover${enabled}:not([aria-invalid="true"]) { border-color: var(--ring); }
${scope} .ui-radio-group input[type="radio"]:checked {
  background: radial-gradient(circle, var(--primary-foreground) 3px, var(--primary) 4px);
}
${choice}:is(:checked, .ui-checkbox:indeterminate):not([aria-invalid="true"]) {
  border-color: var(--primary);
  box-shadow: var(--breeze-raised);
}

/* Dates, page numbers and navigation */
${scope} .ui-calendar [data-calendar] {
  width: 16.5rem;
  max-width: min(100%, 100vw - 12px);
  padding: 0.75rem;
  border-radius: var(--breeze-panel-radius);
  box-shadow: var(--card-shadow);
}
${scope} .ui-calendar header {
  margin-bottom: 0.75rem;
  font: 750 1rem/1.2 var(--font-heading, var(--font-sans));
}
${scope} .ui-calendar [data-days] { row-gap: 0.25rem; }
${scope} .ui-calendar [data-days] > span { font-weight: 660; }
${day} { width: 2rem; height: 2rem; }
${scope} .ui-calendar [data-calendar] header > button:not(.ui-select) {
  border-color: var(--border);
  box-shadow: var(--card-shadow);
}
${day}[aria-current="date"] {
  background: var(--breeze-mint);
  font-weight: 700;
}
${scope} .ui-pagination :is(a, button) {
  min-width: 2.25rem;
  height: 2.25rem;
  font-weight: 620;
}
${scope} .ui-sidebar :is(a, button, summary) {
  gap: 0.625rem;
  border-radius: min(var(--radius), 1rem);
  font-weight: 600;
}
${scope} .ui-sidebar nav > :is(a, button) { min-height: 2.375rem; }
${scope} .ui-sidebar details a { font-weight: 500; }
${scope} .ui-sidebar header [data-trigger] {
  font: 750 1.125rem/1.2 var(--font-heading, var(--font-sans));
  letter-spacing: -0.035em;
}
${scope} .ui-sidebar :is([aria-current="page"], details[open] > summary) {
  background: var(--sidebar-accent);
  color: var(--breeze-accent-ink);
}
${day}:hover${enabled}:not([aria-pressed="true"]),
${scope} :is(.ui-sidebar, .ui-pagination) :is(a, button, summary):hover${enabled}:not([aria-current="page"]) {
  background: var(--accent);
  color: var(--breeze-accent-ink);
}
${day}[aria-pressed="true"],
${scope} .ui-pagination :is(a, button)[aria-current="page"]${enabled} {
  background: var(--accent);
  color: var(--breeze-accent-ink);
  border-color: var(--primary);
  box-shadow: var(--breeze-raised);
  font-weight: 700;
}

/* Menus and overlays */
${scope} :is(.ui-dropdown-menu-panel, .ui-context-menu-panel, .ui-popover-panel,
  .ui-hover-card-panel, .ui-select-menu, .ui-combobox [role="listbox"],
  .ui-dialog-panel, .ui-alert-dialog-panel) {
  background: var(--popover);
  border: 1px solid var(--border);
  border-radius: var(--breeze-panel-radius);
  box-shadow: var(--breeze-floating);
}
${scope} .ui-date-picker [data-calendar][popover] { box-shadow: var(--breeze-floating); }
${scope} :is(.ui-dropdown-menu-panel, .ui-context-menu-panel) { padding: 0.375rem; }
${menuItem}, ${option} {
  padding-block: 0.4375rem;
  font-weight: 530;
  border-radius: min(calc(var(--radius) * 0.8), 0.75rem);
}
${option}[aria-selected="true"] { color: var(--breeze-accent-ink); font-weight: 700; }
${menuItem}:is(:focus, :hover, [aria-expanded="true"])${enabled},
${option}:is(:focus, :hover, [data-active="true"])${enabled} {
  background: var(--accent);
  color: var(--accent-foreground);
}
${dialog} {
  --breeze-dialog-padding: clamp(1rem, 4vw, 1.5rem);
  padding: var(--breeze-dialog-padding);
}
${scope} :is(.ui-dialog-panel, .ui-alert-dialog-panel) footer {
  margin: 0 calc(-1 * var(--breeze-dialog-padding)) calc(-1 * var(--breeze-dialog-padding));
  padding-inline: var(--breeze-dialog-padding);
}
${dialog} h2 {
  font: 800 1.375rem/1.15 var(--font-heading, var(--font-sans));
  letter-spacing: -0.04em;
}
${dialog}::backdrop {
  background: light-dark(#211e303d, #07060c99);
  backdrop-filter: blur(4px);
}
${scope} .ui-tooltip-panel {
  background: var(--foreground);
  color: var(--card);
  padding: 0.5rem 0.75rem;
  font-weight: 600;
  box-shadow: var(--breeze-floating);
}
${scope} .ui-tooltip-panel p { color: inherit; }
${scope} :is(.ui-calendar, .ui-radio-group, .ui-sidebar, .ui-pagination) :is(a, button, input, summary):focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 1px;
}
${menuItem}:focus-visible, ${option}:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: -2px;
}
@media (prefers-reduced-motion: reduce) {
  ${scope} :is(.ui-button, .ui-checkbox, .ui-table tr), ${scope} .ui-switch::before { transition: none; }
}`
  },
}
