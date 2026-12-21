import type { StyleDefinition } from "../tokens.ts"

export const Toolfolk: StyleDefinition = {
  keywords: "warm cream paper ink orange pastel calculator",
  defaults: {
    base: "Cream",
    primary: "#ff601f",
    font: "DM Sans",
    radius: "Large",
    mode: "Light",
  },
  headingFont: "Bricolage Grotesque",
  tokens: {
    panelBorder: "2px solid var(--border)",
    cardShadow: "4px 5px var(--border)",
    cardRadiusScale: 1.375,
    buttonHeight: "2.625rem",
    progressHeight: "0.75rem",
  },
  rules: ({ scope, title, button, field, sliderThumb }, preset) => {
    const raised = `${button}:not(:disabled, [aria-disabled="true"], .ui-button-group *)`
    const tabs = `${scope} .ui-tabs:not([data-variant="line"])`
    return `
${scope} {
  --background: light-dark(#fffaf0, #171512);
  --card: light-dark(#daebff, #243346);
  --popover: var(--background);
  --toolfolk-peach: light-dark(#ffc4a5, #523328);
  --toolfolk-mint: light-dark(#b9e8c1, #203e30);
  --toolfolk-pink: light-dark(#ffbfce, #502a38);
  --border: var(--foreground);
  --ring: light-dark(#095fbf, #9ad7ff);
  --accent: light-dark(#ffdf80, #604722);
  --secondary: light-dark(#c8bcf9, #453864);
  --muted: light-dark(#fffaf0, #352f29);
  ${preset.primary === "#ff601f" ? "--primary-foreground: #171512;" : ""}
  font-weight: 500;
  letter-spacing: -0.02em;
}
${title}, ${scope} :where(h1, h2, h3), ${scope} .ui-card-title, ${scope} .ui-alert > :is(h2, h3, h4, strong) {
  font-family: var(--font-heading, var(--font-sans));
  font-weight: 800;
  letter-spacing: -0.045em;
  line-height: 1.1;
}
${title} { font-size: 1.375rem; }
${scope} .ui-card:where(:nth-child(6n+1 of .ui-card):has(~ .ui-card)) {
  background-color: light-dark(#ffd978, #49391e);
}
${scope} .ui-card:where(:nth-child(6n+3 of .ui-card)) { background-color: var(--secondary); }
${scope} .ui-card:where(:nth-child(6n+4 of .ui-card)) { background-color: var(--toolfolk-peach); }
${scope} .ui-card:where(:nth-child(6n+5 of .ui-card)) { background-color: var(--toolfolk-mint); }
${scope} .ui-card:where(:nth-child(6n+6 of .ui-card)) { background-color: var(--toolfolk-pink); }
${scope} :is(.ui-dialog-panel, .ui-alert-dialog-panel) {
  background: var(--background);
  border-radius: min(calc(var(--radius) * 1.375), 22px);
  box-shadow: 5px 6px var(--border);
}
${scope} :is(.ui-label, .ui-button, .ui-accordion summary, .ui-badge) { font-weight: 800; }
${scope} .ui-accordion summary::after {
  content: "+";
  border: none;
  width: auto;
  height: auto;
  font-size: 1.4em;
  color: currentColor;
  transform: none;
}
${scope} .ui-accordion details[open] > summary::after { content: "\\2212"; transform: none; }
${scope} .ui-chart rect { stroke: var(--border); stroke-width: 1.75; }
${scope} .ui-badge:where(:not([data-variant="destructive"])) { border: var(--panel-border); }
${scope} .ui-badge[data-variant="secondary"], ${scope} .ui-alert:not([data-variant="destructive"]) {
  background: var(--accent);
  color: var(--foreground);
}
${button} {
  border-radius: min(13px, var(--radius));
  border: var(--panel-border);
  box-shadow: 3px 4px var(--border);
}
${scope} .ui-button[data-variant="default"]:hover { background-color: var(--primary); }
${scope} .ui-button[data-variant="outline"] { background-color: var(--background); }
${scope} .ui-button[data-variant="outline"]:hover { background-color: var(--accent); }
${scope} .ui-button[data-variant="link"] {
  color: var(--foreground);
  text-decoration: underline 2px var(--primary);
  text-underline-offset: 4px;
}
${raised}:hover {
  box-shadow: 5px 6px var(--border);
}
${raised}:active {
  box-shadow: 1px 1px var(--border);
}
@media (prefers-reduced-motion: no-preference) {
  ${raised}:hover { transform: translate(-1px, -2px); }
  ${raised}:active { transform: translate(2px, 2px); }
}
@media (prefers-reduced-motion: reduce) {
  ${button}:is(:active, :hover), ${button} { transition: none; transform: none; }
}
${field}:where(:not([aria-invalid="true"])) {
  background-color: var(--background);
  border: var(--panel-border);
  border-radius: min(9px, var(--radius));
}
${scope} :is(.ui-progress, .ui-checkbox, .ui-switch):where(:not([aria-invalid="true"])) {
  border: var(--panel-border);
  background: var(--background);
}
${scope} :is(.ui-checkbox, .ui-switch):is(:checked, :indeterminate) {
  --primary-foreground: var(--foreground);
  background: var(--accent);
}
${scope} .ui-switch { width: 34px; height: 20px; }
${scope} .ui-switch[data-size="sm"] { width: 26px; height: 16px; }
${scope} .ui-switch::before {
  background: var(--foreground);
  box-shadow: inset 0 0 0 2px var(--background);
}
${scope} .ui-switch:checked::before { box-shadow: inset 0 0 0 2px var(--accent); }
${scope} .ui-radio-group input[type="radio"]:where(:not([aria-invalid="true"])) {
  border: var(--panel-border);
  background: var(--background);
}
${scope} .ui-radio-group input[type="radio"]:checked {
  background: var(--foreground);
  box-shadow: inset 0 0 0 3px var(--accent);
}
${scope} .ui-slider {
  --primary: var(--foreground);
  --muted: color-mix(in srgb, var(--foreground) 18%, var(--background));
  background-size: 100% 7px;
}
${sliderThumb(`
  width: 1rem;
  height: 1rem;
  background: var(--foreground);
  border: none;
  box-shadow: none;
`)}
${scope} .ui-segmented-control, ${tabs} [role="tablist"] {
  gap: 0.5rem;
  background: transparent;
  padding: 5px;
}
${scope} .ui-segmented-control > :is(label, a), ${tabs} [role="tab"] {
  border: var(--panel-border);
  border-radius: min(12px, var(--radius));
  color: var(--foreground);
  background: var(--background);
  font-weight: 800;
  min-height: 2.25rem;
}
${scope} .ui-segmented-control > :is(label:has(> input:checked), a[aria-current="page"]),
${tabs} [role="tab"][aria-selected="true"],
${tabs} [role="tab"][aria-selected="true"]:hover {
  background: var(--accent);
  color: var(--foreground);
  box-shadow: 2px 3px var(--border);
}
${scope} :is(.ui-button, .ui-input, .ui-select, .ui-textarea, .ui-slider, .ui-switch, .ui-checkbox, .ui-radio-group input, [role="tab"]):focus-visible,
${scope} .ui-segmented-control > label:has(> input:focus-visible) {
  outline: 3px solid var(--ring);
  outline-offset: 2px;
}
`
  },
}
