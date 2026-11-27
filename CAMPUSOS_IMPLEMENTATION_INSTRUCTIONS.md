# CampusOS — Audit Remediation and Implementation Instructions

> Read `AGENTS.md` and all five supporting project MD files before starting. This is the implementation work order based on the read-only audit dated 2026-11-27. The owner approved the mixed feature approach and granted Codex authority to refactor and remove genuinely out-of-scope V1 features.

## 1. Objective and constraints

CampusOS is an MSc IT academic project: College Club Management System with Academic-Based Smart Workshop Recommendations.

V1 stack: HTML5, CSS3, Bootstrap 5, Vanilla JavaScript ES6 modules, and browser `localStorage`. No backend, framework, database, build system, or new library without explicit owner approval.

Priorities:
- Repair required features and confirmed bugs.
- Keep JavaScript understandable and syllabus-level.
- Keep HTML/CSS simple, consistent, and responsive.
- Make every in-scope control work.
- Remove genuinely out-of-scope features safely, or retain them as unavailable controls with the exact alert: `This feature is currently unavailable.`
- Test real workflows across Student, Coordinator, and Admin.
- Do not add unrelated features or perform an unnecessary redesign.

The mixed approach means: implement features in the approved V1 scope; remove or clearly disable features outside V1. Codex may refactor and remove out-of-scope implementation, but must not delete required functionality, destroy user data, or invent business rules. If scope is unclear, document the uncertainty and ask before destructive changes.

## 2. Reconfirm the audit before editing

The audit reported:
- 38 HTML pages, 5 CSS files, 25 JavaScript modules, and 2 local PNG assets.
- All 25 JS files passed `node --check`.
- All 38 routes loaded in headless Chrome without a captured JS exception.
- 592 local HTML references were checked; no missing targets, duplicate IDs, or unmatched explicit labels were found.
- External Bootstrap 5.3.3, Google Fonts, and remote images were blocked by the audit environment. Responsive conclusions were therefore limited.
- Individual controls and all end-to-end workflows were not exhaustively tested.

Before changing files, inspect the current working tree and confirm the findings still reproduce. Do not overwrite unrelated user changes.

## 3. Confirmed bugs — fix these first

### A. High: malformed localStorage can be overwritten with seed data

Files: `js/core/storage.js`, `js/data/seedData.js`.

Audit evidence: `readJSON` returns a fallback on parse failure; `ensureSeedData` treats `null` as an absent key and writes seed data. In a browser test, malformed JSON under `campusos_users` was replaced by five demo users.

Required fix:
1. Distinguish a missing key from a present-but-malformed key.
2. Never silently replace malformed existing data with seed data.
3. Seed only when a key is genuinely absent and first-run behavior requires it.
4. Preserve malformed raw data or provide a safe recovery path.
5. Check all storage collections for the same pattern.
6. Never clear all localStorage during normal page initialization.
7. Use simple readable helpers, not a complex storage framework.

Test: missing key initializes as intended; valid data remains unchanged; malformed data is not overwritten; unrelated keys survive; no unrelated page crashes.

### B. High: Student proposal saves the wrong club and venue

Files: `student/propose-event.html`, `js/pages/student.js`, `js/services/eventService.js`.

Audit evidence: HTML uses `#hostClub` and `#eventVenue`; handler searches for `select[name='clubId'], #clubId` and `input[name='venue'], #proposalVenue`. Fallbacks save `club-001` and `TBD`. A test selected AI & Machine Learning Guild and entered Student Center, but stored the fallback values.

Required fix:
1. Match selectors to the actual form fields.
2. Save the selected club ID and entered venue.
3. Remove fallback values that conceal selector errors.
4. Validate missing/invalid fields and show useful feedback.
5. Confirm selected club exists and is permitted for the user.
6. Preserve the existing proposal/review workflow.
7. Inspect similar forms for selector mismatches.

Test: submit a non-default club and custom venue; verify exact stored values; test invalid/missing values; verify the appropriate reviewer can see the proposal if that workflow exists.

### C. High: registration loses academic preferences; department values mismatch

Files: registration HTML, `js/pages/register.js`, `js/core/auth.js`, `js/services/recommendationService.js`, `js/data/workshopTopics.js`.

Audit evidence: registration does not pass selected track/interests to `registerStudent`; new users get empty `interests`. Registration stores department codes such as `computing`, while seeded events use full names; recommendations compare exact strings. A test confirmed the selected track was not stored.

Required fix:
1. Trace registration fields through handler, auth service, stored user, and recommendation service.
2. Persist selected track and interests.
3. Inspect requirements and seed data, then choose one consistent department representation across users/events/recommendation matching.
4. Do not invent academic fields or recommendation rules.
5. Keep recommendation logic simple and explainable.
6. Handle no interests/no matches without crashing.
7. Do not describe deterministic rules as AI-powered.

Test: register with selected preferences; inspect stored values; verify department matching and relevant recommendations; test empty interests/no matches; refresh and confirm persistence.

### D. Medium: login accepts any password for a known email

Files: `auth/login.html`, `js/pages/login.js`, `js/core/auth.js`.

Audit evidence: form asks for password but handler passes only email to `loginWithEmail`; auth matches email only. A known email with an incorrect password reached the Student Dashboard.

Required fix:
1. Pass both email and password to authentication.
2. Verify credentials consistently against the existing demo-account model.
3. Inspect seeded accounts and requirements before changing data shape.
4. If seeded accounts have no password data, implement a clearly documented, consistent demo-only credential approach; do not leave the password field unused or invent undocumented hidden credentials.
5. Failed login must not set the current user.
6. Valid login must route to the correct role.
7. Logout must clear current-user/session state.
8. Document that localStorage/client-side authentication is not production security. Never claim it is secure; do not store real passwords in plain text.

Test: correct credentials pass; wrong password, unknown email, and empty fields fail; failed login does not alter `campusos_current_user`; valid role routing and logout work.

## 4. Other audit findings

### E. Medium: placeholder controls and dead links

Audit examples: `index.html`, `auth/login.html`, `admin/settings.html`, `admin/calendar.html`, `student/calendar.html`, `leader/event-form.html`.

Examples include SSO, Forgot Password, policy links, calendar controls, Save as Draft, settings controls, and `href="#"` links.

For every visible control:
1. Classify it as Working, Navigation, Unavailable in V1, or Decorative/non-interactive.
2. Implement it if required by V1.
3. Otherwise remove it safely or retain it with the exact unavailable alert.
4. Do not show the alert for a feature that should work.
5. Do not use broad listeners that intercept unrelated controls.
6. Prevent placeholder links from jumping to `#` or reloading.
7. Record every unavailable feature in the final report.

Do not automatically remove every example; check project requirements and dependencies first.

### F. Medium: Coordinator multi-club behavior is ambiguous

Files: `js/pages/leader.js`, `js/data/seedData.js`.

Audit evidence: `getManagedClub` returns the first assigned club, or falls back to the first club in the collection. Seed Coordinator has two assigned clubs, while UI uses only the first. An unassigned Coordinator may see an unrelated first club.

Required fix:
1. Check actual Coordinator requirements.
2. If multiple clubs are allowed, support assigned clubs consistently with a simple UI.
3. If exactly one club is required, enforce and document that rule in seed data and role logic.
4. Remove the unsafe fallback that presents an unrelated club as assigned.
5. Show a clear empty state for a Coordinator with no assigned club.
6. Verify normal UI actions cannot manage another Coordinator's club.

### G. Medium: advanced/event-bus JavaScript conflicts with standards

Files identified: `js/pages/student.js`, `js/pages/leader.js`, `js/pages/admin.js`.

Audit evidence: custom `campusos:refresh` events; also `Array.reduce`, optional chaining, and object spread.

Required fix:
1. Review all modules for patterns disallowed by `JAVASCRIPT_STANDARDS.md`.
2. Replace custom event-bus refresh patterns with direct function calls or a simple page refresh function where practical.
3. Replace `reduce` with a clear loop when easier to understand.
4. Simplify optional chaining/object spread only where that improves syllabus-level readability.
5. Preserve behavior; do not mechanically rewrite every modern construct.
6. Remove unused imports, duplicate listeners, and dead code.
7. Retest every page that imports changed modules.

## 5. HTML, CSS, navbar, sidebar, and responsive cleanup

Audit reported:
- Role pages mostly share `aside.sidebar`, `nav.sidebar-nav`, and `header.dashboard-header`, but brand/action classes and some labels vary.
- `responsive.css` is empty and not referenced.
- Horizontal overflow was measured at 747px on `leader/members.html`, `admin/calendar.html`, `admin/club-form.html`, `admin/manage-clubs.html`, `admin/manage-users.html`, `admin/reports.html`, and `admin/settings.html`.
- Because Bootstrap was blocked, these measurements cannot conclusively be attributed to project CSS.

Required work:
1. Inspect actual CSS/HTML before editing.
2. Keep design simple; no dramatic redesign.
3. Standardize shared navbar/sidebar structure and styling while preserving role-specific links.
4. Login/Register use public/auth navigation, not authenticated dashboard sidebar.
5. Fix the seven reported pages, then inspect all other pages at desktop, tablet, and mobile sizes.
6. Remove/consolidate duplicate CSS safely; avoid override piles and unnecessary `!important`.
7. Check local assets and graceful behavior when external fonts/images fail.
8. Decide whether the empty `responsive.css` should be removed or used only if useful.
9. Verify HTML/ID/class changes do not break JS selectors.
10. Do not claim responsive tests passed if Bootstrap/resources remain unavailable.

Acceptance: consistent dashboard navigation; correct role links; consistent public auth navigation; valid local links; no unexpected overflow, clipping, or overlap at tested sizes; no regressions from shared CSS.

## 6. Verify and document the storage model

Audit found these current keys; verify them against source before treating this list as final:

| Key | Purpose reported by audit |
|---|---|
| `campusos_users` | User records |
| `campusos_current_user` | Current user record |
| `campusos_clubs` | Clubs, coordinator IDs, member IDs |
| `campusos_events` | Events, club IDs, registered user IDs |
| `campusos_proposals` | Proposals and review fields |
| `campusos_announcements` | Announcements and author/scope data |
| `campusos_membership_requests` | Membership requests and review fields |
| `campusos_seeded_v1` | Seed version |

Required work:
- Verify actual keys, shapes, readers, and writers.
- Update `DATA_STORAGE.md` and replace its `To inspect` placeholders with verified facts.
- Ensure each concept uses one consistent key and shape.
- Ensure create/read/update/delete use the same data source.
- Preserve valid data and avoid silent destructive migration.
- Verify current-user state, role routing, and logout.
- Test data created by one role appearing in relevant other-role views.
- Test navigation and refresh persistence.
- Document localStorage limitations.

## 7. End-to-end workflows

Test only workflows actually in the project scope, but test each supported workflow end to end.

Authentication:
- Register valid student and reject invalid data.
- Save selected academic track/interests.
- Login with valid and invalid credentials.
- Route to correct role.
- Logout and refresh behavior.

Student:
- Browse clubs/details.
- Join/leave if supported.
- View events/workshops.
- Register/cancel if supported.
- Submit proposal if supported.
- View recommendations and verify persisted preferences.

Coordinator:
- Open permitted pages.
- View only assigned clubs.
- Create/edit/delete supported activities.
- Review proposals and manage members where supported.
- Verify changes appear in relevant Student/Admin views.

Admin:
- Manage supported users/clubs/events.
- Verify changes appear in relevant views.
- Verify role-appropriate navigation.

Cross-role examples, where supported:
- Student joins club → Coordinator sees membership.
- Coordinator creates event → Student sees event.
- Student registers → relevant Coordinator/Admin view reflects registration.
- Student submits proposal → authorized reviewer can process it.

Testing each page separately is not proof that the connected workflow works.

## 8. Implementation sequence

**Phase 0 — Reconfirm baseline**
- Read all root MD files and this work order.
- Inspect working tree; preserve unrelated user changes.
- Reproduce audit findings and note any changed source state.

**Phase 1 — Data integrity**
- Fix malformed localStorage handling and seed initialization.
- Verify first-run, valid existing data, malformed data.
- Update `DATA_STORAGE.md`.

**Phase 2 — Core JavaScript**
- Fix proposal field mapping.
- Fix registration preference persistence and department consistency.
- Fix recommendation inputs.
- Fix login password checking and logout.
- Fix Coordinator multi-club handling.
- Simplify advanced/event-bus patterns.

**Phase 3 — Feature scope and controls**
- Inventory all visible controls.
- Implement in-scope controls.
- Remove out-of-scope features safely or use standard alert.
- Remove dead links and broken destinations.

**Phase 4 — HTML/CSS/navigation**
- Standardize navbars/sidebars.
- Keep public auth navigation separate.
- Fix overflow and inspect all pages.
- Verify responsive behavior when dependencies are available.

**Phase 5 — Integration/regression**
- Test all supported role workflows.
- Test shared JS/CSS dependencies across affected pages.
- Test storage after navigation and refresh.
- Fix regressions before moving on.

**Phase 6 — Final audit**
- Follow `TESTING_AND_AUDIT.md`.
- Update supporting docs with verified facts.
- Produce an evidence-based report.
- Do not claim 100% completion while an in-scope item is failed, blocked, or not tested.

## 9. Testing integrity

Use these statuses:
- `PASS — Verified`
- `FAIL`
- `NOT TESTED`
- `BLOCKED`
- `NOT APPLICABLE`

A syntax check is not a browser test. A page loading is not proof all controls work. A function existing is not proof its workflow works.

For each important test, record page/role, preconditions, exact action, expected result, actual result, status, and evidence. If browser automation is unavailable, say so. If external resources are blocked, mark dependent visual checks blocked and explain why.

## 10. Documentation to update

- `PROJECT_OVERVIEW.md`: verified scope, role workflows, and actual recommendation behavior.
- `JAVASCRIPT_STANDARDS.md`: keep standards; only document an exception if owner explicitly approves it.
- `UI_CSS_STANDARDS.md`: record implemented shared navigation/design conventions.
- `DATA_STORAGE.md`: actual keys, shapes, readers/writers, and test results.
- `TESTING_AND_AUDIT.md`: actual test coverage and evidence.

Do not weaken `AGENTS.md` to make non-compliant code appear acceptable.

## 11. Final report required

Report:
1. Summary.
2. Files inspected.
3. Files changed and purpose.
4. Root cause for each audit finding.
5. Fixes implemented.
6. Features removed and why they were out of V1 scope.
7. Unavailable features, page/control, and alert verification.
8. JavaScript patterns simplified.
9. Verified storage keys/data structures.
10. Tests performed and observed results.
11. Tests not performed or blocked and why.
12. Remaining bugs/risks with severity.
13. Implementation status separately from test status.
14. Next steps.

Never hide failed tests, removed features, blocked checks, or untested workflows. Do not claim 100% completion without evidence for every in-scope requirement.

## Final rule

**Preserve required behavior. Simplify the code. Remove only genuinely out-of-scope features. Verify the real user workflow.** A simple, syllabus-level feature that works is better than an advanced feature that is difficult to understand or only appears to work.

## Implementation execution record — 2026-11-27

Phases 1–6 were carried out in the working tree. Data initialization, core JavaScript, V1 control scope, navigation/CSS cleanup, cross-role workflows, and final documentation were updated. Final static and browser evidence, along with blocked and not-tested items, is recorded in `CAMPUSOS_FINAL_AUDIT.md` and `TESTING_AND_AUDIT.md`. This record distinguishes implementation from verification and does not mark every feature as tested.
