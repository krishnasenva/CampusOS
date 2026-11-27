# CampusOS â€” Testing and Audit Standard

> **Purpose:** Prevent false audit passes. Codex must verify actual browser behavior where possible and clearly distinguish tested results from code inspection.

## 1. Core audit principle

**Code presence is not proof of working functionality.**

These statements are not equivalent:
- A function exists.
- A button has an event listener.
- A page loads.
- A JavaScript file passes syntax checking.
- A user can complete the intended workflow successfully.

Only the last item, when actually exercised and observed, proves the workflow works.

## 2. Audit stages

Complete the stages relevant to the task. For a full project audit, inspect all stages.

### Stage 1 â€” Repository inventory
- List all HTML pages.
- List all CSS files.
- List all JavaScript modules.
- Identify assets and external dependencies.
- Map each page to its loaded CSS and JavaScript.
- Identify role ownership and navigation destinations.

### Stage 2 â€” HTML and file integrity
- Check missing files and broken relative paths.
- Check duplicate IDs and invalid markup patterns.
- Check forms, buttons, links, and labels.
- Confirm selectors expected by JavaScript exist in the page.

### Stage 3 â€” CSS and responsive review
- Check missing styles, duplicate/conflicting rules, and unintended overrides.
- Check shared navbar/sidebar consistency.
- Check login/register public navigation.
- Check desktop, tablet, and mobile layouts where browser tools allow.
- Check overflow, overlap, clipping, and readability.

### Stage 4 â€” JavaScript static review
- Check module entry points.
- Check imports and exports.
- Check syntax and likely runtime errors.
- Check selectors and event listeners.
- Identify unused, duplicate, overly advanced, or out-of-scope code.
- Check forms and validation logic.

### Stage 5 â€” Data review
- Inventory actual localStorage keys and shapes.
- Check consistent reads/writes.
- Check authentication/session and role data.
- Check initialization and reset behavior.
- Check cross-page data relationships.

### Stage 6 â€” Browser runtime review
Where a browser is available:
- Open each relevant page.
- Inspect the developer console.
- Inspect failed network/file requests.
- Exercise page initialization.
- Check responsive layouts.
- Do not ignore errors merely because the page appears.

### Stage 7 â€” Interaction testing
Test every visible actionable control:
- Buttons
- Forms
- Links
- Navbar items
- Sidebar items
- Dropdowns
- Tabs
- Modals
- Search and filters
- Registration and cancellation controls
- Any other interactive elements

Classify each control as Working, Navigation, Unavailable in V1, or Decorative/non-interactive.

### Stage 8 â€” End-to-end workflow testing
Test complete role-based workflows, not isolated functions. Use the real scope documented by the project. Examples may include authentication, student club membership, event creation, event registration, and admin management if those features exist.

### Stage 9 â€” Regression testing
After changing shared CSS, shared JavaScript, storage, navigation, or common markup, retest all pages that depend on the changed code.

## 3. Required status vocabulary

Use only clear statuses:

- **PASS â€” Verified:** The test was performed and the expected result was observed.
- **FAIL:** The test was performed and the expected result did not occur.
- **NOT TESTED:** The test could not be performed. State why.
- **BLOCKED:** A dependency, missing requirement, or environment issue prevented the test.
- **NOT APPLICABLE:** The requirement does not apply to this page/project scope. Explain if not obvious.

Do not use `PASS` based only on source-code inspection.

## 4. Severity levels

- **Critical:** Core application or role workflow is blocked, or data is corrupted/inaccessible.
- **High:** Important page, feature, authentication, or role behavior fails.
- **Medium:** A feature or layout has a defect but a workaround exists.
- **Low:** Minor visual, wording, or maintainability issue.

## 5. Functional test record

For every important test, record:

| Field | What to record |
|---|---|
| Test ID | Unique short identifier |
| Page/role | Page and user role |
| Preconditions | Required test data or login state |
| Action | Exact user action performed |
| Expected result | What should happen |
| Actual result | What was observed |
| Status | PASS, FAIL, NOT TESTED, BLOCKED, or NOT APPLICABLE |
| Evidence | Screenshot, console output, or clear observation |
| Related issue | Bug ID if a defect was found |

Do not invent screenshots, logs, or evidence. If evidence is unavailable, say so.

## 6. Minimum workflow test ideas

Adapt this list to the features that actually exist.

### Authentication
- Valid registration
- Invalid/incomplete registration
- Valid login
- Invalid login
- Correct role-based destination
- Logout
- Refresh behavior after login/logout

### Student
- View club list/details
- Join/leave club where supported
- View workshop/event list/details
- Register/cancel where supported
- Verify recommendations and their displayed reasoning where supported
- Verify data after refresh

### Club Coordinator
- Open permitted coordinator pages
- Create/edit/delete supported activities
- View relevant membership data
- Verify changes appear in student/admin views where required

### Admin
- Open permitted admin pages
- View/manage supported users, clubs, and events
- Verify changes are reflected in other relevant pages

### Navigation and UI
- Public navbar on login/register
- Role-appropriate dashboard navbar/sidebar
- Active page state
- Every visible link destination
- Responsive navigation
- Unavailable feature alert behavior

Do not mark a test as passed if the corresponding feature is not in scope or could not be exercised. Use the appropriate status.

## 7. Browser testing and tool limitations

- Use the browser/testing tools available in the current Codex environment.
- If browser automation is available, use it for repeatable interactions.
- If it is not available, perform available checks and clearly report that browser-level verification remains outstanding.
- A syntax checker, linter, or static code review does not replace browser testing.
- Do not claim a page was opened or a button clicked unless that actually happened.
- Record the environment and limitations affecting test coverage.

## 8. Bug tracking

For each discovered issue, record:
- Bug ID
- Short title
- Affected page(s)
- Role
- Steps to reproduce
- Expected behavior
- Actual behavior
- Root cause, if known
- Severity
- Fix status
- Retest result

Do not close an issue merely because code was changed. Close it only after an appropriate retest passes.

## 9. Regression rules

After a change, test:
- The page directly changed.
- Other pages importing the same JavaScript module.
- Other pages using the same stylesheet or shared class.
- Other pages reading/writing the same localStorage data.
- Related role-based workflows.
- Navbar/sidebar navigation affected by the change.

A shared fix can create multiple regressions. Do not test only the page where the edit was made.

## 10. Full audit report format

A full audit report should contain:

1. Audit date and environment
2. Repository inventory
3. Pages and roles inspected
4. Architecture and dependency findings
5. Critical/high/medium/low issues
6. HTML findings
7. CSS and responsive findings
8. JavaScript findings
9. localStorage/data findings
10. Functional test results
11. End-to-end workflow results
12. Unavailable V1 features
13. Not-tested and blocked items
14. Remaining risks
15. Recommended next actions

Include exact affected file paths and page names wherever possible.

## 11. Completion and percentage rules

- Do not claim 100% completion unless every in-scope requirement has been tested and passed.
- Exclude out-of-scope features from the completion denominator, but list them transparently.
- Do not count `NOT TESTED` or `BLOCKED` as passed.
- Report implementation status separately from test status.
- Do not inflate completion percentages based on the number of files created or functions found.
- If there is no agreed requirements checklist, do not invent a precise overall completion percentage. First establish the scope.

## 12. Final task report

After substantial work, report:

- Files inspected
- Files changed
- Root causes
- Fixes implemented
- Features simplified or removed and why
- Unavailable V1 controls and their alert behavior
- Tests actually performed and results
- Tests not performed and reasons
- Remaining bugs/risks with severity
- Next recommended task

## 13. Audit integrity rule

An honest `NOT TESTED` is better than a false `PASS`. An audit is useful only when its findings reflect what was actually inspected and executed.

## 14. Implementation verification record â€” 2026-11-27

The phased V1 remediation was implemented and checked against the browser demo. The evidence-based result is in `CAMPUSOS_FINAL_AUDIT.md`.

### Final static checks

- `node --check` â€” 25 JavaScript modules checked; 0 syntax errors.
- HTML inventory â€” 38 pages; 0 missing local references, 0 duplicate IDs, and 0 unmatched explicit labels.
- Stylesheet inventory â€” 4 local CSS files; the empty, unreferenced `css/responsive.css` was removed.
- The project has 2 local PNG assets. External Bootstrap, Google Fonts, and remote imagery did not load in the isolated browser environment.

### Browser and workflow evidence

- All 38 routes were loaded in headless Chrome in the isolated profile; no captured module/runtime exceptions or console errors were observed.
- Responsive document overflow was checked across 13 dashboard pages at 375, 768, and 1024 CSS pixels (39 measurements): no document-level horizontal overflow was observed.
- Verified workflows included registration and invalid form rejection, login and logout, profile validation/update, storage first-run and malformed-data preservation, student proposal and Coordinator review, Coordinator event creation/edit, student recommendation and event registration, club membership request/approval, Admin club creation/reset, announcements across roles, and the standard unavailable-feature alert.
- The Student cancel-registration and Coordinator cancel-event UI paths were not counted as verified in this final record because the final interaction attempt did not return usable browser evidence. Their source paths remain implemented; see the audit's NOT TESTED list.
- Responsive checks establish document overflow only. Final styling with external dependencies loaded was not verified.

See `CAMPUSOS_FINAL_AUDIT.md` for test preconditions, observed results, unavailable controls, limitations, and remaining risks.

### Student Dashboard follow-up â€” 2026-11-27

- Student login and dashboard data were browser-tested with two seeded student accounts. Welcome name/department/semester, joined-club count, eligible upcoming-event count, and pending-request count matched their respective localStorage records.
- Temporary isolated event cases confirmed past, cancelled, wrong-department, and wrong-semester events are excluded. An empty event collection produced a zero count and both expected empty states; test data was restored.
- Search filtered the displayed dashboard event/recommendation items, showed a no-results state, restored results when cleared, and did not trigger the unavailable alert.
- Event-detail navigation rendered the selected event. Browse Clubs, View Calendar, View All Events, View All Recommendations, My Events, Announcements, Profile, header announcements, and Logout were activated and verified.
- Responsive browser checks at 375, 768, 1024, and 1440 CSS px had no document overflow and kept dashboard cards, sidebar, event rows, and recommendation rows in bounds. One 375px heading/link overflow was fixed and rechecked.
- No JavaScript runtime exceptions were captured in these flows. Dashboard sidebar, search, and announcements icons use inline SVG. External Bootstrap and Inter font appearance remains blocked in the browser environment.

## Student module test update â€” 2026-11-27

The Student cancellation UI gap in the earlier record is closed: in isolated Chrome, a Student registered for `event-003`, saw it in My Events, dismissed the confirmation (record stayed registered), then accepted the confirmation (record was removed). This replaces the earlier **NOT TESTED** status for Student cancellation only; Coordinator event cancellation remains **NOT TESTED** in the earlier audit.

All 11 Student routes were loaded at 375, 768, 1024, and 1440 CSS px (**44 checks**). Each had nine sidebar links, one active item, fully rendered content, and no document-level horizontal overflow. The browser also exercised login, Student dashboard metrics and AWS search, event registration/details/cancellation, calendar month/date selection, relevant announcements, profile save, membership request, proposal submission, assigned Coordinator proposal approval, and logout. No Student runtime exceptions were captured in the final runs. Full action evidence and the CDN limitation are in `CAMPUSOS_FINAL_AUDIT.md`, Student Module follow-up.

Static validation after the changes: 25 JavaScript files pass `node --check`; an HTML scan of 38 pages found no missing local references, duplicate IDs, or unmatched explicit labels. Bootstrap and Google Fonts remained inaccessible to the isolated browser; the responsive checks therefore verify local layout bounds, not the final CDN-loaded visual treatment. Coordinator member-request approval was exercised in the isolated follow-up: the Coordinator approved user-004 for club-002, and Jordan Reed then saw the club as an active membership.

Screenshot evidence is saved at `audit-evidence/student-dashboard-1440.png`; external CDN styles were blocked during capture.


Cross-role membership approval was also verified after the Student module summary: the Coordinator approved `req-001` for club-002, the request and canonical club membership records updated, and Jordan Reed saw an active membership on Student My Clubs.
