import { isFramework } from "./frameworks.ts"

// Each public component has an adapter and a demo for every registered framework.
export const standalone: Record<string, string> = {
  "number-field":
    "Provide a label and set min, max and step to bound the value. Arrow keys adjust the number. Home and End jump to the limits. Enter or blur commits typed input. Set locale and formatOptions for Intl.NumberFormat. A named field submits the raw number, so 25% submits 0.25. Use defaultValue or value and onValueChange in React, or v-model in Vue.",
  "tags-input":
    "Start with an array of strings. Press Enter or comma to add a tag, paste a list, or press Backspace in an empty input to remove the last tag. Pass suggestions for a filterable list and max to limit the count. Read repeated form values with FormData.getAll(name). Use defaultValue or value and onValueChange in React, or v-model in Vue.",
  stepper:
    "Pass steps with a title, optional description, disabled state and optional SVG icon path. Steps start at 1. Use arrow keys, Home and End to focus a step and Enter to select it. Set vertical for a column or linear to prevent skipping ahead. Bind value and onValueChange in React or v-model in Vue to switch the content below the steps.",
  "range-calendar":
    "Select two dates in either order. The value holds start and end as YYYY-MM-DD strings. An empty end means selection is in progress. Bind value and onValueChange in React or v-model in Vue. Set min and max to restrict dates, singleMonth for a compact view, or name to submit name-start and name-end. Arrow keys move by day or week. Page Up and Page Down change months.",
  sonner:
    "Mount one Sonner host and import toast from the same file. Call toast with a title and optional description, type, duration in milliseconds or action. The returned function dismisses the message. Set duration to 0 to keep it open. Use toast.promise to update a loading message on success or error. Set position on the host or a single toast to top-left, top-center, top-right, bottom-left, bottom-center or bottom-right. The default is top-center. Each position shows up to limit messages (default 3). Hover or focus to expand and pause the stack. Swipe vertically or press Escape on a focused notification to dismiss it.",
  chart:
    "Pass a label and numeric data with a label per point. Type supports bar, line or area. Use color or the --chart-1 theme token. Set domainMax to give series a common upper bound. Hover or focus individual points for exact values.",
  "data-table":
    "DataTable handles sorting, filtering, row selection and pagination. The example imports Table, Checkbox, Input, Label and Button. Wrap a native table in Table and add a Button to each sortable header. Set data-page-size to control pagination and data-selection-summary to show the number of selected rows.",
  questionnaire:
    "Use one fieldset per step, with named native controls. Omit required for optional steps. Listen for the bubbling complete event to collect the FormData in event.detail. Answers stay in the form while you go back.",
  "multi-select":
    "Pass a label and items with a unique value, label and optional group or disabled state. Type to filter, use the arrow keys and press Enter to toggle a choice. Backspace removes the last choice when search is empty. Set compact to show a count or max to limit selections. Customize options, chips and empty results with renderOption, renderChip and empty in React or the #option, #chip and #empty slots in Vue. Use defaultValue or value and onValueChange in React, or v-model in Vue. Set name to submit repeated values and read them with FormData.getAll(name).",
  combobox:
    "Pass items with value, label and optional keywords or disabled. Customize rows and empty results with renderOption and empty in React or the #option and #empty slots in Vue. The input shows the label. Read the value with onItemSelect in React or @item-select via $event.detail in Vue. For full control, supply an input with role combobox and a listbox of options as children. Use data-label for the displayed text, data-value for the selection, data-keywords for search and aria-disabled to disable an option. New options follow the current filter. Use MultiSelect for multiple choices.",
  command:
    "Use an input with role combobox and a listbox of options. Filter by typing and press Enter to select. Set aria-disabled to disable an item. Attach click handlers directly to options or listen for item-select on the wrapper. Use data-keywords for custom search text and data-search-only for options shown only after typing. Listen for item-highlight to follow the active option.",
  calendar:
    "Use an empty data-calendar container and a hidden input for the selected ISO date. Listen to change events or read the form value. Add data-dropdown for month and year selectors. Use data-min and data-max on the wrapper to limit dates. Set lang for localized dates and data-week-numbers to display week numbers. Arrow keys move between days and Page Up or Page Down changes month.",
  "date-picker":
    "Use an empty data-calendar container and a hidden input for the selected ISO date. Listen to change events or read the form value. Add data-dropdown for month and year selectors. Use data-min and data-max on the wrapper to limit dates. Arrow keys move between days and Page Up or Page Down changes month.",
  slider:
    "A native single-value range input. Pass min, max and step. Use value and onChange or defaultValue in React and v-model in Vue. Native keyboard controls and form submission are supported.",
  "input-otp-group": "Group adjacent InputOTPSlot cells inside InputOTP.",
  "input-otp-slot":
    "Pass the code from InputOTP and a zero-based index to display a character.",
  "input-otp-separator": "Insert a visual divider between groups of digits.",
  "input-otp":
    "A single numeric input supports autofill, paste, deletion and form submission. Length defaults to six. Set alphanumeric to accept letters as well as digits. Use value and onValueChange or v-model to read the code as a string.",
  menubar:
    "Use a details element per section. Put the trigger text in summary and the actions or links in a div. Use left and right arrows between sections and Escape to close.",
  "navigation-menu":
    "Use a details element per section. Put the trigger text in summary and the actions or links in a div. Use left and right arrows between sections and Escape to close.",
  sidebar:
    "Set --sidebar-width (16rem), --sidebar-width-mobile (18rem) and --sidebar-width-icon (3rem) on Sidebar or a parent. Set collapsible to icon (default) for an icon rail, offcanvas to hide the panel, or none to keep it open. Use a button with data-trigger inside Sidebar, or put a data-sidebar-trigger button beside it with aria-controls matching the sidebar id. Wrap labels in spans and give icon links an aria-label. Ctrl+B or Command+B toggles while focus is on the trigger or inside the sidebar.",
  "code-block":
    "Provide pre and code elements. Add data-copy to a button in figcaption. Wrap individual lines in spans to use data-numbered, data-add and data-remove. Content stays plain text unless you supply highlighted markup.",
  toast:
    "Use Toast for a single local message. For app-wide notifications, use Sonner. Add a trigger and a manual popover with role status. Set data-duration in milliseconds on the wrapper. A value of zero keeps it open. Hover or focus pauses auto-dismissal.",
  tabs: 'Pair buttons with role tab and panels with role tabpanel in the same order. Initial selection follows aria-selected. Arrow keys, Home and End move focus. Keep tabs and panels in sync when reordering. Navigation skips disabled tabs. Use aria-orientation="vertical" for up and down arrows and data-variant="line" for the line style.',
  "toggle-group":
    'Use Button with the ghost variant. Add data-multiple="true" for independent buttons or omit it for single selection. Set aria-pressed for the initial value. Listen to the change event on the group.',
  carousel:
    "Place slides inside data-track with data-prev and data-next buttons. Touch scrolling snaps to slide boundaries. Arrow keys move between slides. Set --slide-width to show multiple items.",
  resizable:
    'Supply two panes separated by a labelled separator. Drag or use arrows, Home and End. Set data-direction="vertical" for stacked panes. Set data-min and data-max as percentages.',
  "message-scroller":
    'Append messages as direct children. New text follows the bottom while the reader is there. Prepending messages keeps the first visible message in place. Use data-start="top" to begin at the top or jump using scrollIntoView.',
  attachment:
    "Use an image or a data-media element, a div with a strong title and small description, and optional buttons in data-actions. Use size default, sm or xs and orientation horizontal or vertical. State accepts idle, uploading, processing, error, done or ready. Use data-trigger for a full-card action. Wrap related files in ui-attachment-group for horizontal scrolling.",
  bubble:
    "The first child is the bubble body. Use a footer for reactions or timestamps. Align end places outgoing messages on the opposite side. Variants include default, muted, outline and ghost.",
  marker:
    'Use variant separator for labeled dividers or bordered for a status row. Use role="status" for live progress updates.',
  message:
    "Add an image or initials span followed by a content div. Nest header, body and footer in the div. Set align to end for outgoing messages.",
  trace:
    "Add native details sections with summary labels for expandable activity and a status line. Use a unique name on mutually exclusive sections.",
  avatar:
    "Set src and alt for an image and fallback for initials when the image is unavailable. Size accepts sm, default or lg. Badge adds a status dot.",
  popover:
    "Set trigger for the button label and supply content for the floating panel. Escape dismisses the popover.",
  tooltip:
    "Set trigger for the button label and supply content shown on hover or keyboard focus. Escape dismisses the popover.",
  "hover-card":
    "Set trigger for the button label and supply content shown on hover or keyboard focus. Escape dismisses the popover.",
  "context-menu":
    'Set trigger for the button label and supply native buttons with role="menuitem". Use arrow keys, Home, End or type the first letter. Escape dismisses the popover. Right-click to position it at the pointer.',
  "dropdown-menu-trigger":
    "Place DropdownMenuTrigger first inside DropdownMenu. It accepts Button variants and sizes. Give an icon-only trigger an aria-label.",
  "dropdown-menu-item":
    "Add DropdownMenuItem after DropdownMenuTrigger. Attach a click handler or set disabled. The menu manages arrow keys and closes after selection.",
  "dropdown-menu-content":
    "Wrap the menu items after DropdownMenuTrigger. DropdownMenu owns the native popover.",
  "dropdown-menu-group": "Group related actions with an aria-label.",
  "dropdown-menu-label": "Add a non-interactive section heading.",
  "dropdown-menu-separator":
    "Separate groups of actions with a native horizontal rule.",
  "dropdown-menu-shortcut":
    "Display a keyboard shortcut beside the item text. Handle shortcuts in your app.",
  "dropdown-menu-sub":
    "Pair a DropdownMenuSubTrigger with the adjacent DropdownMenuSubContent.",
  "dropdown-menu-sub-trigger":
    "Open a submenu using a click or the right arrow key.",
  "dropdown-menu-sub-content":
    "Place child actions in this native popover. Give it an aria-label.",
  "dropdown-menu-checkbox-item":
    "Toggle a menu option with Space or Enter. Use checked and onCheckedChange in React or v-model in Vue.",
  "dropdown-menu-radio-group":
    "Use value and onValueChange in React or v-model in Vue to select one radio item.",
  "dropdown-menu-radio-item":
    "Set a unique value for each choice inside DropdownMenuRadioGroup.",
  "dropdown-menu":
    "Place DropdownMenuTrigger first, followed by DropdownMenuItem actions. The trigger prop and native menu items also work. Use arrow keys, Home, End or type the first letter. Escape closes the menu.",
  dialog:
    'Provide trigger, title and optional description. Put actions in a form with method="dialog". The browser handles modal focus and Escape. Read button values with onClose or @close. Control visibility with open and onOpenChange or v-model:open.',
  "alert-dialog":
    'Provide trigger, title and optional description. Put actions in a form with method="dialog". The browser handles modal focus and Escape. Read button values with onClose or @close. Control visibility with open and onOpenChange or v-model:open.',
  drawer:
    'Provide trigger, title and optional description. Put actions in a form with method="dialog". The browser handles modal focus and Escape. Read button values with onClose or @close. Control visibility with open and onOpenChange or v-model:open. Set side to left, right, top or bottom. Swipe the handle toward its edge to dismiss. Set modal to false to keep the surrounding page interactive.',
  sheet:
    'Provide trigger, title and optional description. Put actions in a form with method="dialog". The browser handles modal focus and Escape. Read button values with onClose or @close. Control visibility with open and onOpenChange or v-model:open. Set side to left, right, top or bottom.',
  "button-group":
    "Group related buttons, inputs or menu triggers under an accessible name. Use a span with role='separator' for a divider, nest groups for spacing or set orientation to vertical for stacked actions.",
  pagination:
    'Provide links or buttons for navigation. Use aria-current="page" once and omit href from unavailable links.',
  "field-error":
    "Place FieldError inside Field and link its id to the control with aria-describedby. Use aria-invalid on the control. Leave the error mounted with no text until validation fails, then supply the message as children or slot content.",
  "field-description":
    "Give the hint an id and reference it with aria-describedby on the control. Place it next to the control before FieldError.",
  "field-label":
    "Use FieldLabel inside a Field. Link it to the input id with htmlFor in React or for in Vue. It uses the shared Label component.",
  "field-legend":
    "Place FieldLegend first inside FieldSet. It renders a native legend that names the fieldset.",
  "field-set":
    "Use a native fieldset to group related fields. Name it with FieldLegend or aria-label. Set disabled to exclude its controls from submission.",
  "field-group":
    "Use FieldGroup to stack fields and nested fieldsets with consistent spacing. Use FieldSet for a semantic group with a legend.",
  field:
    "Nest a FieldLabel, control and optional FieldDescription. Associate them with matching IDs. Use FieldError for errors and set aria-invalid on the control. Orientation accepts vertical, horizontal or responsive.",
  "input-group":
    'Place inputs or textareas next to icons, buttons or text. Add data-align="block-start" or "block-end" for stacked content.',
  "segmented-control":
    'Give the group an accessible name with aria-label. Wrap each input and its content in a label. Use radios with a shared name and distinct values for one choice, or checkboxes for multiple choices. Arrow keys move between radios. Space toggles a focused checkbox. Bind the inputs with checked and onChange in React or v-model in Vue. Set size to sm, md or lg, fullWidth to stretch the group, or disabled to disable the fieldset. For page navigation, use as="nav" with links and aria-current="page" on the active link.',
  "radio-group":
    'Give native radios a shared name and unique values. The browser manages arrow keys, focus and form submission. Use orientation="horizontal" for a row.',
  table:
    'Wrap a native table for horizontal scrolling. Use caption, thead, tbody and tfoot for accessible structure. For controls, place a data-table-toolbar row, a data-table-viewport div wrapping the table and a data-table-pagination footer inside Table. Add data-filter to filter triggers and aria-sort on sorted column headers. Mark selected rows with data-state="selected".',
  typography:
    "Wrap semantic prose, headings, lists, quotes, links and inline code. Use data-lead on introductions and data-muted on supporting text.",
  collapsible:
    "Make summary the first child and pass open for an expanded initial state. Listen to the native toggle event.",
  accordion:
    "Use details with summary as the first child. Give items the same unique group name to keep one open at a time, or omit name to allow multiple. Pass open on the initial item.",
  alert:
    "Use a heading and a paragraph inside the alert. Optional SVG icons align to the first row. Set variant to destructive for errors.",
  "card-header":
    'Place CardHeader inside Card. Use a heading and a paragraph, then add an optional button with data-slot="card-action".',
  "card-content":
    "Place CardContent directly inside Card for consistent horizontal spacing. It renders a native section.",
  "card-footer":
    "Place CardFooter last inside Card. Add buttons and an optional output for a form status.",
  "card-title": "Use inside CardHeader for the heading.",
  "card-description": "Place below CardTitle for supporting text.",
  "card-action": "Place a button in the action column of CardHeader.",
  card: 'Compose CardHeader, CardContent and CardFooter inside Card. Native header, section and footer also work. Use size="sm" for compact spacing or size="lg" for a larger title and more space.',
  "aspect-ratio":
    "Pass a numeric ratio such as 16 / 9. Images and videos fill the box using object-fit cover.",
  breadcrumb:
    'Place an ordered list of links inside the navigation. Set aria-current="page" on the current location. Separators follow writing direction.',
  direction:
    "Set dir to rtl, ltr or auto. Browser direction inheritance applies to descendants, including native form elements.",
  empty:
    "Use header for an optional icon, title and description. Place actions after the header.",
  item: "Use an optional image, a content div and actions. In React and Vue set as to button or a for an interactive row. Use data-item-content for the title and description and data-item-meta for a timestamp. Wrap rows in a data-item-list container to hide optional metadata at narrow widths. Variant accepts default, outline or muted. Size accepts default, sm and xs.",
  "scroll-area":
    "Set a bounded width or height. The native scroll container supports keyboard navigation, touch and horizontal content. Provide an accessible label.",
  select:
    "Pass items with label, value and optional group or disabled. Set alignItemWithTrigger to false to open next to the button. Use value with onValueChange or defaultValue in React and v-model in Vue 3.5+. Set name to include the selection in FormData and required to reject empty values. Reset restores the initial selection. If you control the value in React, reset it in the parent. Use arrow keys, Home, End or type to find an option. Enter selects and Escape cancels. The dropdown uses the browser Popover API.",
  badge:
    'Set variant to default, secondary, destructive, outline, ghost, link, success, warning, info or pending. Add data-icon="inline-start" or data-icon="inline-end" to an inline SVG for compact spacing.',
  skeleton:
    "Give the placeholder the dimensions of the content it replaces. The pulse follows reduced motion preferences. Set aria-busy on the live content region.",
  spinner:
    "This SVG exposes a loading status by default. Change aria-label to describe the task, or set aria-hidden when adjacent text already announces the status.",
  separator:
    "Orientation defaults to horizontal. A vertical separator fills the height of its flex container. Set aria-hidden for decoration only.",
  progress:
    "Use value and max on the native progress element. The default maximum is 100. Omit value for an indeterminate operation. Provide a label or aria-label.",
  kbd: "Wrap each key name or icon in a kbd element. Use a flex row to group shortcuts. Bind the actual shortcut in the host application.",
  switch:
    'Use size="sm" for the small switch. React supports checked, defaultChecked and onCheckedChange. In Vue use v-model:checked. Name, value, disabled and required work with native forms.',
  "color-picker":
    'Drag across the color field or use the arrow keys to adjust saturation and brightness. Switch between HEX and RGB, enter an opacity percentage, or pick a preset. Use variant="circle", "swatch" or "inline". The native option opens the browser picker for opaque colors. Set name to submit #rrggbb or #rrggbbaa. Bind value and onValueChange in React or v-model in Vue.',
  checkbox:
    "Use checked and onCheckedChange or defaultChecked in React, and v-model:checked in Vue. Set indeterminate for a mixed state. The browser handles Space, labels, validation and form submission.",
  input:
    "Set type, name, autocomplete and required as on a native input. Bind a text field with value and onChange in React or v-model in Vue. Set aria-invalid and aria-describedby to link a validation error.",
  textarea:
    "Set rows, maxlength and required on the native textarea. Use value with onChange or v-model. Field sizing grows with content in supporting browsers.",
  label:
    "Wrap one input, or connect a separate input by matching its id to htmlFor in React or for in Vue. A click on the label focuses the field.",
  "native-select":
    "Use native option and optgroup children. Set size to sm for a compact select. Use defaultValue or value with onChange in React and v-model in Vue. Multiple selection uses an array of values.",
  button:
    "Use variant for default, outline, secondary, ghost, destructive or link. Size accepts xs, sm, default, lg, icon, icon-xs, icon-sm and icon-lg. Native attributes and click events pass through. The default type is button.",
  toggle:
    "Use defaultPressed for an initial state. For a controlled toggle, use pressed with onPressedChange in React or v-model:pressed in Vue. Set variant to outline for a border and size to sm or lg. Space and Enter activate the native button.",
}

export const standaloneDescriptions: Record<string, string> = {
  "number-field": "Edit a number with step buttons and localized formatting.",
  "tags-input": "Turn typed or pasted text into removable tags.",
  stepper: "Show progress through a sequence of steps.",
  "range-calendar": "Choose a start and end date across one or two months.",
  sonner:
    "Queue notifications from anywhere in your app, with actions and timed dismissal.",
  accordion: "Expand one section at a time or open several answers together.",
  "alert-dialog": "Request confirmation before an important action.",
  alert: "Keep a notice visible alongside the relevant content.",
  "aspect-ratio":
    "Reserve a fixed proportion of space for images as the page resizes.",
  attachment: "Present a file with its thumbnail, size and upload status.",
  avatar: "Show a profile picture or fall back to initials.",
  badge: "Add a status, count or category to an item.",
  breadcrumb: "Show the current location and link back to its parent pages.",
  bubble: "Arrange chat replies with distinct styles for each participant.",
  button:
    "Trigger an action with a native button. Choose a size, visual style and optional icon.",
  "button-group": "Join related actions in a horizontal or vertical group.",
  calendar: "Browse months and choose a date using the mouse or keyboard.",
  "card-header": "Group a card heading, description and optional action.",
  "card-content": "Hold the main content of a card.",
  "card-footer": "Group actions and status messages at the bottom of a card.",
  "card-title": "Use inside CardHeader for the heading.",
  "card-description": "Place below CardTitle for supporting text.",
  "card-action": "Place a button in the action column of CardHeader.",
  card: "Group content and actions in a panel with a header and footer.",
  "color-picker":
    "Choose a color with a gradient, presets, HEX or RGB values and opacity.",
  checkbox: "Select independent options in a form.",
  "code-block":
    "Show code with optional line numbers, highlighted changes and a copy action.",
  collapsible: "Show or hide details with a native disclosure control.",
  "multi-select":
    "Search a list and select multiple options as removable chips or a count.",
  combobox: "Filter suggestions as you type and choose a matching result.",
  command: "Find commands by typing or navigating with the keyboard.",
  "context-menu": "Open actions with a right click or the keyboard.",
  "date-picker": "Choose a date in a calendar that opens from a button.",
  dialog:
    "Open a native dialog for a short task and return focus when it closes.",
  direction: "Set the reading direction for a section of the interface.",
  "dropdown-menu-trigger": "Open an actions menu from a button.",
  "dropdown-menu-item": "Run a menu action from a native button.",
  "dropdown-menu-content": "Wrap the menu items after DropdownMenuTrigger.",
  "dropdown-menu-group": "Group related actions with an aria-label.",
  "dropdown-menu-label": "Add a non-interactive section heading.",
  "dropdown-menu-separator":
    "Separate groups of actions with a native horizontal rule.",
  "dropdown-menu-shortcut": "Display a keyboard shortcut beside the item text.",
  "dropdown-menu-sub":
    "Pair a DropdownMenuSubTrigger with the adjacent DropdownMenuSubContent.",
  "dropdown-menu-sub-trigger":
    "Open a submenu using a click or the right arrow key.",
  "dropdown-menu-sub-content": "Place child actions in this native popover.",
  "dropdown-menu-checkbox-item": "Toggle a menu option with Space or Enter.",
  "dropdown-menu-radio-group":
    "Use value and onValueChange in React or v-model in Vue to select one radio item.",
  "dropdown-menu-radio-item":
    "Set a unique value for each choice inside DropdownMenuRadioGroup.",
  "dropdown-menu":
    "Open a list of actions from a button and navigate them with the keyboard.",
  empty: "Explain why a view has no content and suggest a next action.",
  "field-error": "Announce a validation message next to an invalid control.",
  "field-description": "Show help text associated with a form control.",
  "field-label": "Name a form field using a linked native label.",
  "field-legend": "Give related controls an accessible group name.",
  "field-set":
    "Group related controls with a native fieldset and optional legend.",
  "field-group": "Stack fields with consistent spacing.",
  field: "Keep labels, controls, hints and validation feedback together.",
  "hover-card": "Show a preview on hover or keyboard focus.",
  input: "Collect a single line of text using a native input.",
  "input-group":
    "Combine a text field with a prefix, suffix or related action.",
  "input-otp-group": "Group adjacent InputOTPSlot cells inside InputOTP.",
  "input-otp-slot":
    "Pass the code from InputOTP and a zero-based index to display a character.",
  "input-otp-separator": "Insert a visual divider between groups of digits.",
  "input-otp":
    "Enter or paste a verification code into separate character slots.",
  item: "Arrange a title, description and optional actions in a compact row.",
  kbd: "Display shortcuts and individual keys.",
  label: "Give a control a visible, clickable name.",
  marker: "Separate parts of a conversation or show a brief status update.",
  menubar: "Organize commands into a row of menus.",
  message:
    "Present a conversation entry with sender details, content and actions.",
  "navigation-menu": "Group destinations under expandable navigation links.",
  pagination:
    "Move between pages of results using numbered links and directional controls.",
  popover:
    "Show contextual content near a trigger using the browser Popover API.",
  progress: "Show how much of a task has finished.",
  questionnaire: "Collect answers through a sequence of questions.",
  "segmented-control":
    "Choose one or more options in a compact row, or use links to switch between pages.",
  "radio-group": "Choose one option from a set of related choices.",
  resizable:
    "Adjust the space between panels by dragging a divider or using the keyboard.",
  "scroll-area":
    "Keep long content inside a scrollable region with styled scrollbars.",
  separator: "Divide groups of content with a horizontal or vertical rule.",
  sheet: "Open a panel from an edge of the screen for a secondary task.",
  sidebar:
    "Organize navigation in a fixed sidebar, an icon rail, or an offcanvas panel.",
  skeleton: "Reserve space for content while it loads.",
  spinner: "Indicate an operation is in progress when its duration is unknown.",
  switch: "Turn a setting on or off.",
  table:
    "Present rows and columns in a semantic table with horizontal scrolling.",
  tabs: "Switch between related panels with a keyboard-accessible tab list.",
  textarea: "Enter and edit multiple lines of text.",
  toast: "Give brief feedback on an action with a dismissible notification.",
  toggle: "Switch an individual action between pressed and released states.",
  "toggle-group": "Select one or several actions in a group of toggle buttons.",
  tooltip: "Reveal a short hint when a control receives focus or hover.",
  trace:
    "Show the steps of a task with expandable details, status updates and links to sources.",
  typography:
    "Style headings, paragraphs, lists and inline code in a section of text.",
  carousel:
    "A carousel with native scroll snapping, touch gestures and keyboard controls.",
  chart:
    "Responsive SVG bar, line and area charts with keyboard-accessible values.",
  "data-table":
    "Filter, sort, select and paginate rows in a native HTML table.",
  drawer:
    "A modal panel that slides in from a screen edge and supports swipe dismissal.",
  "native-select":
    "A native select with an enhanced menu in browsers that support customizable selects. Use Select for consistent menu styling across browsers.",
  select:
    "A styled dropdown with a checkmark, keyboard navigation and type-ahead search.",
  "message-scroller":
    "A scrolling conversation that follows new messages and preserves your position when older messages load.",
  slider: "A single-value range input with a styled track and thumb.",
}

export const componentIds = Object.keys(standalone).sort()

export function standaloneRoute(slug?: string[]) {
  if (
    slug?.length !== 3 ||
    slug[0] !== "components" ||
    !isFramework(slug[1]) ||
    !Object.hasOwn(standalone, slug[2])
  )
    return null
  return {
    framework: slug[1],
    name: slug[2],
  }
}
