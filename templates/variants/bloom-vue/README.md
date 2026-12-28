# Bloom Vue in green

Start with a fresh copy of the Bloom Studio Vue download. To build the download locally, run `npm run generate` at the repository root and extract `public/standalone/bloom-studio.zip`.

Copy `bloom.css`, `main.ts`, `Projects.vue`, `Records.vue` and `WorkspaceResults.vue` from this folder into the extracted project root, replacing the matching files. Run `npm install` and `npm run dev` there. The packaged `preview.html` remains a snapshot of the neutral version.

The four variables in `bloom.css` color the primary action, logo and selected navigation item in both light and dark modes. Remove its import in `main.ts` to restore the neutral palette. The Vue files use the shared destructive badge for overdue projects and the theme colors for workspace icons. Sidebar hover comes from SpanUI.
