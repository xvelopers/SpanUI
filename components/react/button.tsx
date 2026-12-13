import * as React from "react"

const css = /* CSS */ `
.ui-button {
  --btn-bg: var(--primary, light-dark(#000, #e5e5e5));
  --btn-fg: var(--foreground, light-dark(#000, #fafafa));
  --btn-muted: var(--muted, light-dark(#f5f5f5, #262626));
  --btn-ring: var(--ring, #a1a1a1);
  --btn-danger: var(--destructive, light-dark(#dc2626, #ff6467));
  --btn-radius: var(--radius, 0.625rem);
  --btn-height: 2rem;
  --btn-icon: 1rem;
  --btn-inset: 0.5rem;
  display: inline-flex;
  box-sizing: border-box;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  height: var(--btn-height);
  padding: 0 0.625rem;
  border-radius: var(--btn-radius);
  border: 1px solid transparent;
  background: transparent;
  background-clip: padding-box;
  color: var(--btn-fg);
  font: inherit;
  font-size: 0.875rem;
  line-height: 1.25rem;
  font-weight: 500;
  user-select: none;
  white-space: nowrap;
  text-decoration: none;
  transition:
    background-color 0.15s,
    color 0.15s,
    box-shadow 0.15s,
    transform 0.15s;
}
.ui-button[hidden] {
  display: none;
}
.ui-button[data-variant="default"] {
  background-color: var(--btn-bg);
  color: var(--primary-foreground, light-dark(#fafafa, #171717));
}
.ui-button[data-variant="default"]:hover {
  background-color: color-mix(in oklab, var(--btn-bg) 80%, transparent);
}
.ui-button[data-variant="outline"] {
  border-color: var(--border, light-dark(#e5e5e5, #ffffff26));
  background-color: var(--background, light-dark(#fff, #ffffff0b));
}
.ui-button[data-variant="outline"]:is(:hover, [aria-expanded="true"]),
.ui-button[data-variant="ghost"]:is(:hover, [aria-expanded="true"]) {
  background-color: var(--btn-muted);
}
.ui-button[data-variant="secondary"] {
  background-color: var(--secondary, var(--btn-muted));
  color: var(--secondary-foreground, var(--btn-fg));
}
.ui-button[data-variant="secondary"]:hover {
  background-color: color-mix(
    in oklch,
    var(--secondary, var(--btn-muted)),
    var(--btn-fg) 5%
  );
}
.ui-button[data-variant="destructive"] {
  color: var(--btn-danger);
  background-color: color-mix(in oklab, var(--btn-danger) 10%, transparent);
  --btn-ring: var(--btn-danger);
}
.ui-button[data-variant="destructive"]:hover {
  background-color: color-mix(in oklab, var(--btn-danger) 20%, transparent);
}
.ui-button[data-variant="link"] {
  color: var(--btn-bg);
  text-underline-offset: 0.25rem;
}
.ui-button[data-variant="link"]:hover {
  text-decoration: underline;
}
.ui-button[data-size$="xs"] {
  --btn-height: 1.5rem;
  --btn-icon: 0.75rem;
  --btn-inset: 0.375rem;
  padding-inline: 0.5rem;
  gap: 0.25rem;
  font-size: 0.75rem;
  line-height: 1rem;
  border-radius: min(calc(var(--btn-radius) * 0.8), 10px);
}
.ui-button[data-size$="sm"] {
  --btn-height: 1.75rem;
  --btn-icon: 0.875rem;
  --btn-inset: 0.375rem;
  font-size: 0.8rem;
  gap: 0.25rem;
  border-radius: min(calc(var(--btn-radius) * 0.8), 12px);
}
.ui-button[data-size$="lg"] {
  --btn-height: 2.25rem;
}
.ui-button:has([data-icon="inline-end"]) {
  padding-inline-end: var(--btn-inset);
}
.ui-button:has([data-icon="inline-start"]) {
  padding-inline-start: var(--btn-inset);
}
.ui-button[data-size^="icon"] {
  width: var(--btn-height);
  padding: 0;
}
.ui-button svg {
  pointer-events: none;
  flex-shrink: 0;
}
.ui-button svg:not([class*="size-"]) {
  width: var(--btn-icon);
  height: var(--btn-icon);
}
.ui-button:focus-visible {
  outline: 0;
  border-color: var(--btn-ring);
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--btn-ring) 50%, transparent);
}
.ui-button[aria-invalid="true"] {
  border-color: var(--btn-danger);
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--btn-danger) 20%, transparent);
}
.ui-button:active:not([aria-haspopup]) {
  transform: translateY(1px);
}
.ui-button:disabled {
  pointer-events: none;
  opacity: 0.5;
}
:where(.dark, [data-theme="dark"]) .ui-button[data-variant="outline"] {
  border-color: var(--input, #ffffff26);
  background-color: color-mix(
    in oklab,
    var(--input, #ffffff26) 30%,
    transparent
  );
}
:where(.dark, [data-theme="dark"]) .ui-button[data-variant="outline"]:hover {
  background-color: color-mix(
    in oklab,
    var(--input, #ffffff26) 50%,
    transparent
  );
}
:where(.dark, [data-theme="dark"]) .ui-button[data-variant="ghost"]:hover {
  background-color: color-mix(in oklab, var(--btn-muted) 50%, transparent);
}
:where(.dark, [data-theme="dark"]) .ui-button[data-variant="destructive"] {
  background-color: color-mix(in oklab, var(--btn-danger) 20%, transparent);
}
:where(.dark, [data-theme="dark"])
  .ui-button[data-variant="destructive"]:hover {
  background-color: color-mix(in oklab, var(--btn-danger) 30%, transparent);
}
@media (forced-colors: active) {
  .ui-button:focus-visible {
    outline: 2px solid Highlight;
  }
}
`

type ButtonProps = React.ComponentProps<"button"> & {
  variant?:
    | "default"
    | "outline"
    | "secondary"
    | "ghost"
    | "destructive"
    | "link"
  size?:
    | "default"
    | "xs"
    | "sm"
    | "lg"
    | "icon"
    | "icon-xs"
    | "icon-sm"
    | "icon-lg"
}

export function Button({
  variant = "default",
  size = "default",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <>
      <style href="native-button" precedence="components">
        {css}
      </style>
      <button
        data-slot="button"
        {...props}
        type={type}
        className={`ui-button ${className}`}
        data-variant={variant}
        data-size={size}
      />
    </>
  )
}
