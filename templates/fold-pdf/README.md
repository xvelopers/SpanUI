# FoldPDF

Open preview.html offline or install with Node.js 24 and npm install. Run npm run dev for Vite or npm run build to check the Vue types and generate dist.

Use #/home, #/new, #/organize and #/merge to preview screens. Press Ctrl+K or Cmd+K to find a tool. Open local PDFs with the browser's built-in viewer, drop files onto the workspace or use a folder to populate Recent. File access lasts for this tab only. The PDF preview depends on browser support.

Open #/editor or choose Editor tools to work in a draft. The panel groups 39 tools. Search by name or use the displayed shortcuts. Drag to draw shapes, trace polygons or mark areas. Click to place text, stamps or a typed signature. Move marks with Move / select and remove them with Eraser. Edit text changes the draft text style across pages. Choose Save and select Save as PDF with the matching page size and orientation in the print dialog. Creating a new draft replaces the previous one.

Imported PDFs use a read-only browser preview. Draft marks are visual examples. Redact and Whiteout leave underlying content intact. Never use them to conceal sensitive data. Field and link marks are illustrations. The 15 file tool screens demonstrate selection and ordering. The support dialog is a placeholder.

Open #/settings to change the theme, accent and sample field colors for this session. Language, AI model, provider, generation and OCR controls preview settings only. No translation engine, API calls or model downloads are included.

App.vue coordinates hash navigation, file selection and the responsive workspace. Edit data.ts for tools, NewDocument.vue for presets and Discover.vue for sample updates. The editable SpanUI components are in spanui/components/ and spanui/layouts/. style.css sets the theme. Each view owns its scoped styles.

CommandPalette.vue uses SpanUI Command and Kbd for grouped search and keyboard navigation. The platform entries in Discover provide instructions for the same offline HTML file. The gallery downloads the bundled workspace. When hosting your own build, include preview.html alongside index.html for the offline download.
