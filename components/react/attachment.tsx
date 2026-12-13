import * as React from "react"

const css = /* CSS */ `
.ui-attachment {
  --tile: 40px;
  --danger: var(--destructive, light-dark(#e7000b, #ff6467));
  position: relative;
  display: flex;
  box-sizing: border-box;
  width: fit-content;
  max-width: 100%;
  min-width: 0;
  align-items: center;
  flex: none;
  gap: 8px;
  padding: 8px;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: calc(var(--radius, 0.625rem) * 1.8);
  background: var(--card, light-dark(white, #171717));
  color: var(--card-foreground, light-dark(#0a0a0a, #fafafa));
  font-size: 0.875rem;
  line-height: 1.25;
}
.ui-attachment[data-size="sm"] {
  --tile: 32px;
  gap: 10px;
  padding: 6px;
  font-size: 0.75rem;
}
.ui-attachment[data-size="xs"] {
  --tile: 28px;
  gap: 6px;
  padding: 4px;
  font-size: 0.75rem;
  border-radius: calc(var(--radius, 0.625rem) * 1.4);
}
.ui-attachment[data-orientation="vertical"] {
  width: 120px;
  flex-direction: column;
  align-items: stretch;
}
.ui-attachment[data-state="idle"] {
  border-style: dashed;
}
.ui-attachment[data-state="error"] {
  border-color: color-mix(in srgb, var(--danger) 30%, transparent);
}
.ui-attachment > :is(img, [data-media]) {
  display: grid;
  place-items: center;
  width: var(--tile);
  aspect-ratio: 1;
  flex: none;
  overflow: hidden;
  object-fit: cover;
  border-radius: var(--radius, 0.625rem);
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-attachment[data-orientation="vertical"] > :is(img, [data-media]) {
  width: 100%;
}
.ui-attachment[data-size="xs"] > :is(img, [data-media]) {
  border-radius: calc(var(--radius, 0.625rem) * 0.8);
}
.ui-attachment [data-media] svg {
  width: 16px;
  height: 16px;
}
.ui-attachment[data-size="xs"] [data-media] svg {
  width: 14px;
  height: 14px;
}
.ui-attachment[data-state="error"] [data-media] {
  background: color-mix(in srgb, var(--danger) 10%, transparent);
  color: var(--danger);
}
.ui-attachment > div:not([data-actions], [data-media]) {
  min-width: 0;
  flex: 1;
}
.ui-attachment[data-orientation="vertical"]
  > div:not([data-actions], [data-media]) {
  padding-inline: 4px;
  flex: auto;
}
.ui-attachment :is(strong, small, a) {
  display: block;
  color: inherit;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-decoration: none;
}
.ui-attachment a:hover {
  text-decoration: underline;
}
.ui-attachment small {
  margin-top: 2px;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  font-size: 0.75rem;
  line-height: 1rem;
  font-weight: 400;
}
.ui-attachment[data-state="error"] small {
  color: color-mix(in srgb, var(--danger) 80%, transparent);
}
.ui-attachment progress {
  width: 100%;
  height: 4px;
  accent-color: var(--primary, light-dark(black, #e5e5e5));
}
.ui-attachment [data-actions] {
  position: relative;
  display: flex;
  flex: none;
  z-index: 2;
}
.ui-attachment[data-orientation="vertical"] [data-actions] {
  position: absolute;
  top: 12px;
  inset-inline-end: 12px;
  gap: 4px;
}
.ui-attachment button {
  display: grid;
  place-items: center;
  flex: none;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.ui-attachment button svg {
  width: 12px;
  height: 12px;
}
.ui-attachment button:hover {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-attachment [data-trigger] {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  border-radius: inherit;
}
.ui-attachment [data-trigger]:hover {
  background: light-dark(#00000006, #ffffff09);
}
.ui-attachment :focus-visible,
.ui-attachment-group:focus-visible {
  outline: 2px solid var(--ring, #a1a1a1);
  outline-offset: 1px;
}
.ui-attachment-group {
  display: flex;
  min-width: 0;
  max-width: 100%;
  gap: 12px;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  padding-block: 4px;
}
.ui-attachment-group > .ui-attachment {
  scroll-snap-align: start;
}
@media (prefers-reduced-motion: no-preference) {
  .ui-attachment [data-spinner] {
    animation: attachment-spin 1s linear infinite;
  }
  .ui-attachment:is([data-state="uploading"], [data-state="processing"])
    strong {
    background: linear-gradient(
        100deg,
        currentColor 40%,
        var(--muted-foreground, #a1a1a1) 50%,
        currentColor 60%
      )
      100% 0 / 250% 100%;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    animation: attachment-shimmer 2.5s linear infinite;
  }
  .ui-attachment button {
    transition: background-color 150ms;
  }
}
@keyframes attachment-spin {
  to {
    transform: rotate(360deg);
  }
}
@keyframes attachment-shimmer {
  to {
    background-position: -65% 0;
  }
}
@media (forced-colors: active) {
  .ui-attachment strong {
    -webkit-text-fill-color: currentColor !important;
  }
}
`
type Props = React.ComponentProps<"div"> & {
  orientation?: "vertical" | "horizontal"
  size?: "default" | "sm" | "xs"
  state?: "idle" | "uploading" | "processing" | "done" | "ready" | "error"
}
export function Attachment({
  orientation = "horizontal",
  state = "done",
  size = "default",
  className = "",
  ...props
}: Props) {
  return (
    <>
      <style href="native-attachment" precedence="components">
        {css}
      </style>
      <div
        data-orientation={orientation}
        data-state={state}
        data-size={size}
        {...props}
        className={`ui-attachment ${className}`}
        data-slot="attachment"
      />
    </>
  )
}
