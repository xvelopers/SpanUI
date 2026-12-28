# Bloom Studio

Open preview.html for the offline demo. All eleven sidebar pages and the project editor share SpanUI’s dashboard-01 structure and AppShell. Try #/search, #/projects/BLM-124 and #/teams. Use Ctrl+K or Cmd+K for quick navigation.

For development use Node.js 24 and run npm install, then npm run dev. Run npm run build to type-check and create dist for static hosting. The bundled preview is a snapshot.

App.vue contains the shell and StudioSidebar.vue contains navigation. Edit data.ts for sample records. Editable SpanUI components live in `spanui/components/`, with AppShell, SplitLayout, BlockPage and other layouts in `spanui/layouts/`. No registry, server API or SpanUI site is needed.

SidebarProvider manages desktop collapse and the mobile drawer. AppShell sets the grid and uses SpanUI’s default sidebar widths. StudioSidebar uses SidebarMenu, SidebarMenuButton, SidebarGroupLabel, SidebarClose and SidebarRail. The Create dropdown uses the actions menu variant and the account uses the profile footer variant. The sidebar uses the SpanUI Default theme and the bundled Geist font. DashboardLayout uses `scroll="content"` to keep the header visible. Split views use PageContent with `flush` so each pane can set its own padding.

## Reusable components in this project

- SpanUI SplitLayout provides the left slot and main content used by Teams, Search, Calendar and Studio guide. Empty side slots take up no space. The panes stack on small screens.
- Records.vue handles table sorting, filtering, column visibility and pagination. WorkspaceResults.vue adds typed rows, actions and navigation for Search and the studio lists.
- WorkspacePage.vue configures My tasks, Clients, Reviews, Asset library and Directory. The entries in workspace.ts come from the same project and team records as the dashboard.
- SearchPage.vue stores applied filters in the URL. Open a result to jump to a team or a specific section of a project, then use Back to return to the search.

## Project editor

Project details uses the movable sections from layout-03. Choose Projects beside the project ID to open a searchable third column. Drag the grips, use the arrow keys on a grip, or open a section menu to move it between the main column, side panel and links. The browser remembers section positions and panel widths across projects. Choose Reset layout from any section menu to restore the defaults. Attachments stay in the current tab.

The dashboard uses Stack, Grid, MetricCard, CardHeader and interactive Item rows. StudioBadge maps record statuses to semantic Badge variants. Records.vue manages filters, sorting and pagination using Table’s toolbar, scrolling viewport and footer. Edit spanui/theme.css for theme values. App-specific layouts live in style.css, shell.css and scoped page styles.

This is a front-end example with fictional records. Edits and calendar events last until reload. Use the sidebar toggle or Ctrl+B to switch between labels and icons on desktop. Connect your own storage and access controls before using real data.
