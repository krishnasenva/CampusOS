# CampusOS — UI, HTML, and CSS Standards

> **Purpose:** Keep CampusOS structurally sound, visually simple, consistent, and responsive. Functionality and clarity are more important than decorative design.

## 1. Design direction

The desired interface is:
- Simple
- Clean
- Readable
- Consistent
- Responsive
- Appropriate for an MSc IT academic project

Do not perform a dramatic redesign unless the owner explicitly asks for it. Fix structural and styling defects while preserving useful existing content and workflows.

Avoid:
- Excessive gradients and decorative backgrounds
- Heavy shadows and unnecessary borders
- Unnecessary animations and transitions
- Overly complex card layouts
- Too many colors or font styles
- New UI libraries
- CSS patches added without inspecting existing rules

## 2. Shared visual language

Use consistent choices across pages for:
- Font family and text hierarchy
- Primary, secondary, and neutral colors
- Page background
- Content width and alignment
- Spacing scale
- Border radius
- Borders and shadows
- Button sizes and states
- Form controls
- Cards and tables
- Responsive breakpoints

Use Bootstrap 5 utilities/components where appropriate and already available. Do not fight Bootstrap with large numbers of overrides.

If the repository already has design tokens or CSS variables, inspect and reuse them. If not, introduce a small, understandable set only when it reduces duplication.

## 3. Navbar rules

- Keep the navbar's overall structure, height, spacing, typography, and visual style consistent.
- Role-specific links may differ between Student, Coordinator, and Admin.
- Different permissions do not justify unrelated navbar designs.
- Ensure the active page is indicated correctly.
- Verify every link points to a real destination.
- Make the mobile layout usable.
- Ensure dropdowns and mobile toggles work if present.

### Login and Register pages

- These are public/authentication pages.
- A simple public navbar is appropriate.
- Do not show authenticated dashboard navigation or a role dashboard sidebar by default.
- Keep the public navbar style consistent between Login and Register.
- Do not show authenticated user details before authentication.

## 4. Sidebar rules

- Dashboard sidebars should share a consistent structure and visual style.
- Student, Coordinator, and Admin may have different navigation items.
- Keep icon placement, spacing, width, active states, typography, and responsive behavior consistent.
- Display only links relevant to the current role and approved permissions.
- Verify that all links work.
- Do not create unrelated sidebar designs page by page.

## 5. HTML structure

Use semantic HTML5:
- `header`, `nav`, `main`, `section`, `aside`, and `footer` where appropriate
- A logical heading hierarchy
- Labels associated with form controls
- Buttons for actions
- Anchors for navigation
- Appropriate input types
- Unique IDs
- Accessible names for controls

Avoid:
- Duplicate IDs
- Invalid nesting
- Empty or dead links
- Buttons without a purpose
- Clickable-looking elements that do nothing
- Unnecessary wrapper elements
- Replacing real page content with generic placeholders

Ensure the JavaScript selectors and HTML structure agree.

## 6. CSS maintenance rules

Before changing CSS:
1. Find which stylesheet the page loads.
2. Find the existing rule that controls the element.
3. Check whether that rule is shared with other pages.
4. Check whether Bootstrap is already providing the style.
5. Fix the root rule where possible instead of appending another override.

Prefer:
- Clear class names
- Small, focused rules
- Shared styles for genuinely shared components
- Page-specific classes for unique layouts
- Responsive rules where needed

Avoid:
- Broad selectors that unintentionally affect every page
- Repeated conflicting declarations
- Excessive `!important`
- Inline styles as a permanent solution
- Hard-coded dimensions that break on smaller screens
- Styling based on fragile DOM position selectors when a class is clearer

## 7. Responsive and visual checks

Check at reasonable desktop, tablet, and mobile viewport sizes.

Inspect:
- Horizontal page overflow
- Navbar wrapping or overlap
- Sidebar behavior
- Content clipping
- Cards and tables overflowing
- Form controls exceeding their containers
- Buttons becoming inaccessible
- Text contrast and readability
- Spacing and alignment
- Fixed/sticky elements covering content

Do not claim responsive behavior is verified unless it was actually checked.

## 8. Interactive UI states

Every visible interactive control must have a clear status:
- Working
- Navigation
- Unavailable in V1
- Decorative/non-interactive

For intentionally unavailable controls, follow the exact standard alert behavior in `AGENTS.md`. Do not use placeholder alerts for controls that should work.

Ensure hover, focus, active, disabled, and selected states are visually understandable where relevant.

## 9. CSS and HTML cleanup

When cleaning up:
- Remove obsolete rules only after checking their usage.
- Remove duplicate rules when safe.
- Preserve page-specific behavior.
- Avoid renaming classes/IDs without updating all references.
- Check JavaScript selectors after HTML/CSS changes.
- Check responsive behavior after shared style changes.

## 10. Required page review checklist

- [ ] HTML structure is valid and understandable.
- [ ] Correct stylesheets are loaded.
- [ ] No missing images, CSS, or font assets.
- [ ] Navbar is consistent and links work.
- [ ] Sidebar is consistent where applicable and links work.
- [ ] Login/Register use public navigation.
- [ ] Page layout is simple and readable.
- [ ] Buttons and forms have clear states.
- [ ] No horizontal overflow at checked viewport sizes.
- [ ] CSS changes do not break other pages.
- [ ] JavaScript selectors still match the markup.

## 11. Completion rule

A page is not complete just because it looks attractive in one screenshot. Its structure, responsive layout, navigation, controls, and JavaScript integration must also work.

## 12. Current shared layout implementation (2026-11-27)

- Public pages use the public Bootstrap navbar; Login and Register keep that same public navigation and do not show an authenticated sidebar.
- Student, Coordinator, and Admin pages use the shared `aside.sidebar`, `.sidebar-nav`, `.dashboard-shell`, and `.dashboard-header` structure. Link sets remain role-specific.
- `css/dashboard.css` owns the shared sidebar/header breakpoints. At 991px the sidebar moves above the page; at 768px the header and profile actions wrap. Data tables use `.table-scroll` so the table can scroll inside its card on narrow screens.
- Supported table/form/report/calendar pages now render concise data-backed views in their existing `main` element. Prototype filters, pagination, and action buttons that have no V1 behavior are removed or marked unavailable.
- The empty, unreferenced `css/responsive.css` was removed. The remaining stylesheets are `style.css`, `components.css`, `dashboard.css`, and `auth.css`.

Responsive measurements were taken in headless Chrome at 375, 768, and 1024 CSS pixels for 13 representative dashboard pages (39 measurements total); no document-level horizontal overflow was observed after the header/table changes. Bootstrap, Google Fonts, and remote imagery were blocked in that test environment, so those checks do not establish the final appearance with the external resources loaded. See `CAMPUSOS_FINAL_AUDIT.md` for the exact limitation.

Student Dashboard follow-up: its three-stat layout, event/recommendation rows, sidebar, and header were also checked at 375, 768, 1024, and 1440 CSS px. A 375px recommendation heading/link overflow was fixed by allowing the heading row to wrap and stack on narrow screens; the final run showed no viewport overflow. Dashboard icons use inline SVG. Bootstrap and Google Fonts were still blocked, so final framework/font styling was not verified.

## Student shell update — 2026-11-27

All Student pages use the shared `.sidebar`, `.sidebar-nav`, `.dashboard-shell`, and `.dashboard-header` layout from `js/components/sidebar.js`, with role links and active-page mapping supplied by the Student configuration. The common shell renders at runtime after role validation; current Student page content is rendered inside the existing `main` area.

Student-specific calendar rules are scoped under `.student-calendar*` in `dashboard.css`; the grid reflows to seven equal columns without a fixed oversized row height. Student event/card links wrap within their content. The shared Student shell was measured on all 11 pages at 375, 768, 1024, and 1440 CSS px with no document-level horizontal overflow. Bootstrap CDN styling was blocked during the screenshot check; visual treatment with Bootstrap loaded remains unverified.
