export const extraGuides = {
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
      "Lay out one to four equal columns with optional responsive stacking.",
    tryIt:
      "Compare the fixed column counts, then switch to mobile to see the responsive grid stack.",
    example: `<Grid columns={4} gap="lg" responsive>
  <div>1</div>
  <div>2</div>
  <div>3</div>
  <div>4</div>
</Grid>`,
    notes: [
      "With responsive enabled, three and four columns switch to two at 1180 px and all columns stack at 640 px. Without it, the column count stays fixed.",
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
      "PageHeader stays 56px tall. A direct h1 gets a centered 16px divider. For breadcrumbs, add data-page-title to their wrapper to use the same divider.",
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
      'The page scrolls by default. Use <DashboardLayout scroll="content"> inside AppShell to keep PageHeader visible while PageContent scrolls. Place both directly inside DashboardLayout.',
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
      "Use flat, inset or floating. For built-in drawer controls, use AppShell.",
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
      "MetricCard uses Card. The modular ZIP includes Card. Import CardContent and Badge separately for this usage.",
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
