const sidebarComposition = `<SidebarProvider variant="flat">
  <Sidebar collapsible="icon" aria-label="Workspace">
    <SidebarHeader><span>Workspace</span><SidebarClose /></SidebarHeader>
    <SidebarContent aria-label="Navigation">
      <SidebarGroup>
        <SidebarGroupLabel>Navigation</SidebarGroupLabel>
        <SidebarMenu>
          <SidebarMenuButton aria-label="Inbox"><InboxIcon /><span>Inbox</span></SidebarMenuButton>
          <SidebarSubmenu open>
            <summary aria-label="Projects"><FolderIcon /><span>Projects</span><ChevronRightIcon /></summary>
            <SidebarMenuSub><SidebarMenuButton>Active</SidebarMenuButton></SidebarMenuSub>
          </SidebarSubmenu>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
    <SidebarRail />
  </Sidebar>
  <SidebarInset><PageHeader><SidebarTrigger />Inbox</PageHeader></SidebarInset>
</SidebarProvider>`
export const extraGuides = {
  "sidebar-provider": {
    intro:
      "Manage collapse state and the mobile drawer for one primary sidebar.",
    tryIt:
      "Toggle the sidebar, press Ctrl or Command + B, or try the drawer at mobile width.",
    example: sidebarComposition,
    notes: [
      "Place Sidebar and SidebarInset directly inside the provider. Choose flat, inset or floating. Set storageKey to remember desktop collapse.",
      "Set --sidebar-width (16rem), --sidebar-width-mobile (18rem) and --sidebar-width-icon (3rem) on SidebarProvider or a parent. The drawer stays within the viewport. Offcanvas mode collapses to zero.",
      "For dashboards, put AppShell directly inside SidebarProvider. AppShell supplies the grid and the provider manages the shared controls. Set --sidebar-padding and --sidebar-gap on a parent to customize the inset dashboard.",
    ],
  },
  "sidebar-trigger": {
    intro: "Toggle the primary sidebar from your page header.",
    tryIt: "Use the button to collapse and restore navigation.",
    example: sidebarComposition,
    notes: [
      "The default button includes an icon and accessible name. Pass children to replace its icon.",
    ],
  },
  "sidebar-close": {
    intro: "Dismiss the mobile sidebar and return focus to the trigger.",
    tryIt: "Switch to mobile, open navigation and press Close sidebar.",
    example: sidebarComposition,
    notes: [
      "Place inside SidebarHeader. On desktop the close button stays hidden.",
    ],
  },
  "sidebar-rail": {
    intro: "Toggle icon mode from the inside edge of a sidebar.",
    tryIt: "Click the sidebar edge to switch between labels and icons.",
    example: sidebarComposition,
    notes: [
      "Place inside an icon sidebar. Keep an accessible SidebarTrigger in the content area.",
    ],
  },
  "sidebar-inset": {
    intro: "Give the main content its own flexible panel beside navigation.",
    tryIt: "Collapse the sidebar and watch the content expand.",
    example: sidebarComposition,
    notes: [
      "Use one SidebarInset per provider. The provider variant determines its border and spacing.",
    ],
  },
  "sidebar-menu": {
    intro: "Stack sidebar actions and disclosures with consistent spacing.",
    tryIt: "Select Inbox or Projects to change the current page.",
    example: sidebarComposition,
    notes: [
      "Place inside SidebarContent. Add buttons or native links with accessible names.",
      'Use variant="actions" for a primary button and an optional icon button. Wrap the primary label in a span. Only its icon remains in collapsed mode. For a dropdown trigger, set --sidebar-action-hover and --sidebar-action-shadow on a parent.',
    ],
  },
  "sidebar-menu-button": {
    intro: "Display an action with an icon, label and current page state.",
    tryIt: "Choose a page or collapse the sidebar to see the icon.",
    example: sidebarComposition,
    notes: [
      "Use aria-current for the active page and aria-label for the collapsed icon. This button can be used directly inside SidebarMenu. Keep SidebarMenuItem for existing button markup.",
      "Use --sidebar-accent and --sidebar-accent-foreground for the current page background and text.",
      "Set --sidebar-active-weight on a parent to change the weight of the current page label. The project workspace uses 550.",
    ],
  },
  "sidebar-menu-sub": {
    intro: "Indent the nested actions of a sidebar disclosure.",
    tryIt: "Open Projects to reveal its nested actions.",
    example: sidebarComposition,
    notes: [
      "Place after summary inside SidebarSubmenu. The native disclosure manages its open state.",
    ],
  },
  "sidebar-group-label": {
    intro: "Label a section of sidebar navigation.",
    tryIt: "Collapse the sidebar to hide the label.",
    example: sidebarComposition,
    notes: [
      "Use inside SidebarGroup before SidebarMenu. Give the navigation landmark an accessible name.",
    ],
  },

  "sidebar-submenu": {
    intro: "Group links in a native disclosure.",
    tryIt: "Open Projects or Reports to reveal the nested items.",
    example:
      '<SidebarSubmenu open>\n  <summary>Projects</summary>\n  <div className="branch"><a href="/active">Active</a></div>\n</SidebarSubmenu>',
    notes: [
      "Keep summary first. The browser manages keyboard controls and the open state.",
    ],
  },
  stack: {
    intro: "Space content vertically with a single responsive column.",
    tryIt: "Compare the space between items in each stack.",
    example: `<Stack gap="lg">
  <h2>Overview</h2>
  <p>Latest activity</p>
</Stack>`,
    notes: [
      "Choose sm, md or lg for 8, 16 or 24 px between items. The default is md.",
    ],
  },
  inline: {
    intro: "Arrange controls in a row that wraps when space runs out.",
    tryIt:
      "Compare the same items aligned at the start, spread apart, and aligned at the end.",
    example: `<Inline gap="sm" justify="between">
  <button>Cancel</button>
  <button>Save</button>
</Inline>`,
    notes: [
      'Set justify to start, between or end. Use align="start" for content with different heights.',
    ],
  },
  grid: {
    intro:
      "Use one to five equal columns, automatically fitted columns or a 2:1 split.",
    tryIt:
      "Compare the fixed column counts, then switch to mobile to see the responsive grid stack.",
    example: `<Grid columns={4} gap="lg" responsive>
  <div>1</div>
  <div>2</div>
  <div>3</div>
  <div>4</div>
</Grid>`,
    notes: [
      "Use auto to fit columns to the available space. The minimum width defaults to 12rem and accepts --grid-min. Use wide-start or wide-end for a wider first or last column. Enable responsive to stack a split or reduce fixed column counts on smaller screens.",
    ],
  },
  container: {
    intro: "Center a section and limit its width without changing the content.",
    tryIt: "Open the preview at full width to compare the maximum widths.",
    example: `<Container size="sm">
  <div>Content</div>
</Container>`,
    notes: [
      "Choose sm for 352 px, md for 960 px, lg for 1280 px or full for fluid width.",
    ],
  },
  "page-header": {
    intro:
      "Place navigation controls, a page title and supporting text in one header.",
    tryIt:
      "Compare a title on its own with headers that include supporting text.",
    example: `<PageHeader>
  <button type="button" data-shell-toggle="">Menu</button>
  <h1>Documents</h1>
  <small>Acme Inc.</small>
</PageHeader>`,
    notes: [
      "The header renders a native header element. AppShell connects the toggle to the sidebar.",
      "Add data-search to a labeled search button with an icon, span and kbd. Only the icon remains on mobile. Use data-notification on a button with a count badge. PageHeader stays 56px tall. A direct h1 gets a centered 16px divider. For breadcrumbs, add data-page-title to their wrapper to use the same divider.",
    ],
  },
  "page-content": {
    intro: "Give the main workspace consistent padding on desktop and mobile.",
    tryIt:
      "The dashed outline marks the edge of the page. Switch to mobile to see the padding change.",
    example: `<PageContent>
  <Stack gap="lg">Project details</Stack>
</PageContent>`,
    notes: [
      "PageContent renders a main landmark. Use it once per page. Its padding decreases from 24 to 16 px on small screens.",
      "Use <PageContent flush> for split views and other content that supplies its own padding.",
    ],
  },
  "auth-layout": {
    intro: "Center a sign-in form or pair it with an illustration.",
    tryIt:
      "Switch to mobile to see the cover disappear and the form take the full width.",
    example: `<AuthLayout variant="split">
  <div className="form-side">
    <Container size="sm">
      <form><h1>Sign in</h1><button>Continue</button></form>
    </Container>
  </div>
  <aside className="cover">Welcome back</aside>
</AuthLayout>`,
    notes: [
      "Use centered for a single form or split for two full-height columns. For a smaller illustrated panel, use panel and wrap both sides in a div with the feature class. The cover hides below 740 px.",
    ],
  },
  "dashboard-layout": {
    intro:
      "Combine a page header and main content inside an inset AppShell panel.",
    tryIt:
      "Toggle navigation to hide the sidebar completely and expand the inset panel. On narrow screens the panel fills the available width.",
    example: `<AppShell>
  <Sidebar collapsible="offcanvas" data-shell-nav="" aria-label="Workspace">Projects</Sidebar>
  <DashboardLayout>
    <PageHeader>
      <button data-shell-toggle="">Menu</button>
      <h1>Overview</h1>
    </PageHeader>
    <PageContent>Dashboard content</PageContent>
  </DashboardLayout>
</AppShell>`,
    notes: [
      "DashboardLayout marks its section as the inset panel. AppShell handles resizing and navigation.",
      'The page scrolls by default. Use <DashboardLayout scroll="content"> inside AppShell to keep PageHeader visible while PageContent scrolls. Place both inside DashboardLayout, optionally wrapped together in SidebarInset.',
    ],
  },
  "sidebar-layout": {
    intro: "Place navigation on either side of a workspace.",
    tryIt:
      "Switch to mobile to see how the content fills the space when the sidebar is hidden.",
    example: `<SidebarLayout variant="flat">
  <div className="content-row">
    <Sidebar>Navigation</Sidebar>
    <section className="rail">Content</section>
  </div>
</SidebarLayout>`,
    notes: [
      "Use flat, inset or floating. For drawer controls use SidebarProvider or AppShell.",
    ],
  },
  "sidebar-header": {
    intro:
      "Use a dropdown in the sidebar header to switch workspaces. Each workspace has an icon, a name, and a plan.",
    tryIt:
      "Open the menu and choose a workspace, or use the arrow keys and press Enter.",
    example: `<SidebarHeader>
  <DropdownMenu>
    <DropdownMenuTrigger variant="ghost">
      <LayersIcon /> Acme Inc. <ChevronsUpDownIcon />
    </DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
      <DropdownMenuItem>
        <LayersIcon /> <span>Acme Inc.<br /><small>Enterprise</small></span>
      </DropdownMenuItem>
      <DropdownMenuItem>
        <GlobeIcon /> <span>Orbit Labs<br /><small>Pro</small></span>
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</SidebarHeader>`,
    notes: [
      "Use an image or SVG followed by a data-brand span containing a strong name and small subtitle. Collapsing keeps the logo visible. Use data-desktop-only for a badge that should make room for SidebarClose on mobile.",
      "Place SidebarHeader inside Sidebar. The full example uses the selected workspace for both the trigger and the checkmark in the menu.",
    ],
  },
  "sidebar-content": {
    intro: "Wrap menu groups in a named navigation landmark.",
    tryIt: "Select an item to change the current page.",
    example: `<SidebarContent aria-label="Workspace">
  <SidebarMenuItem>Projects</SidebarMenuItem>
</SidebarContent>`,
    notes: ["Give each navigation region a distinct accessible label."],
  },
  "sidebar-footer": {
    intro: "Keep account information at the bottom of the sidebar.",
    tryIt: "The account stays below the navigation area.",
    example: `<SidebarFooter>
  <i className="initials">JD</i>
  <span>Jamie Davis<small>jamie@example.com</small></span>
</SidebarFooter>`,
    notes: [
      "Place after SidebarContent. The initials remain visible in icon mode.",
      'Use variant="profile" for an account button with an Avatar, a name in a span and an optional trailing icon. Only the avatar stays visible when collapsed.',
    ],
  },
  "sidebar-group": {
    intro: "Collect related navigation items under a section label.",
    tryIt: "Select an item in either group to change the active page.",
    example: `<SidebarGroup>
  <span className="group-title">Workspace</span>
  <SidebarMenuItem>Projects</SidebarMenuItem>
</SidebarGroup>`,
    notes: ["Use a separate group for each navigation section."],
  },
  "sidebar-menu-item": {
    intro: "Render a native button for a workspace action.",
    tryIt: "Compare an active item, an available item and a disabled item.",
    example: `<SidebarMenuItem aria-label="Projects" aria-current="page">
  <span>Projects</span>
</SidebarMenuItem>`,
    notes: [
      "Use aria-current to mark the active page. Add an icon next to the label for collapsed navigation. Use an anchor for a URL.",
    ],
  },
  "metric-card": {
    intro: "Display a value, a trend badge and supporting text.",
    tryIt: "Compare a positive and a negative trend.",
    example: `<MetricCard>
  <CardContent>
    <div className="metric-label">Revenue <Badge variant="outline">+12%</Badge></div>
    <strong>$1,250</strong>
    <p>Compared with last month</p>
  </CardContent>
</MetricCard>`,
    notes: [
      "For a clickable metric, pass a native button with data-metric containing an optional SVG, a span with data-metric-label, a strong value and a small description. MetricCard uses Card. The modular ZIP includes Card. Import CardContent and Badge separately for this usage.",
    ],
  },
  "chart-panel": {
    intro: "Pair a responsive chart with a heading and range controls.",
    tryIt:
      "Choose a time range to update the chart. Hover over the line to inspect a value.",
    example: `<ChartPanel>
  <CardHeader><h2>Visitors</h2></CardHeader>
  <div className="plot"><Chart type="area" label="Visitors" data={series} /></div>
</ChartPanel>`,
    notes: [
      "ChartPanel uses Card. Define series as an array of label and value objects. Copy the preview for the interactive period selector and axis labels.",
    ],
  },
}
