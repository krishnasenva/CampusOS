# CampusOS — Codex Project Instructions

> **Purpose:** This file defines the rules Codex must follow whenever it inspects, edits, tests, or documents CampusOS. Read this file before making changes. These instructions apply to the entire repository unless a more specific, user-approved instruction overrides them.

## 1. Project identity

CampusOS is an MSc IT academic project: a **College Club Management System with Academic-Based Smart Workshop Recommendations**.

### Technology stack — fixed for V1

- HTML5
- CSS3
- Bootstrap 5
- Vanilla JavaScript (ES6 modules)
- `localStorage` for client-side persistence
- No backend in V1

Do not introduce React, Vue, Angular, jQuery, TypeScript, Node-based application frameworks, databases, APIs, build systems, or additional libraries unless the project owner explicitly approves the change.

The goal is a reliable, understandable academic project—not an unnecessarily complex commercial application.

## 2. User roles and application scope

CampusOS has three roles:

1. **Student** — discovers clubs, views workshops/events, joins clubs, registers for available activities, and uses relevant student features.
2. **Club Coordinator** — manages the assigned club, its members, and its workshops/events as supported by the existing project requirements.
3. **Admin** — oversees users, clubs, events, and other administration features already defined in the project.

Before changing a feature, inspect the existing pages and project documentation to understand its intended role and workflow. Do not invent new business rules or silently change role permissions.

Treat CampusOS as one connected application, not as unrelated HTML pages. Shared data and workflows must behave consistently across Student, Coordinator, and Admin pages.

## 3. Academic-level JavaScript only — strict rule

The JavaScript must remain understandable to a student who knows basic JavaScript and is learning DOM manipulation and ES6 modules.

### Allowed JavaScript concepts

Prefer these concepts:

- `let` and `const`
- strings, numbers, booleans, arrays, and plain objects
- functions and arrow functions where they improve readability
- parameters and return values
- `if`, `else if`, and `else`
- `switch` when appropriate
- `for`, `while`, and `for...of` loops
- basic array methods such as `forEach`, `map`, `filter`, and `find` when they make the code clearer
- DOM selection and manipulation (`getElementById`, `querySelector`, `querySelectorAll`, `textContent`, `innerHTML` only when safe, `classList`, and element creation)
- event listeners and form events
- basic form validation
- ES6 `import` and `export`
- `localStorage` with `JSON.stringify()` and `JSON.parse()`
- basic error handling with `try...catch` when genuinely needed

Use simple, descriptive variable and function names. Add short comments where they help explain the logic.

### Do not introduce advanced or out-of-syllabus JavaScript

Do not add advanced patterns or features merely because they are fashionable or convenient. Unless the owner explicitly approves them, avoid:

- complex classes, inheritance, and object-oriented architectures
- advanced closures, currying, decorators, generators, and iterators
- `Proxy`, `Reflect`, metaprogramming, and symbols
- complex recursion or functional-programming abstractions
- custom state-management systems, reactive frameworks, or event-bus architectures
- service workers, Web Workers, WebSockets, and background processing
- advanced asynchronous flows, promises chains, or `async`/`await` where a simple synchronous solution is sufficient
- dynamic code execution (`eval`, `Function`) or unnecessary reflection
- complicated design patterns, dependency-injection frameworks, or custom module loaders
- unnecessary third-party JavaScript packages

This list is a guardrail, not a reason to remove normal browser APIs that are necessary for a basic feature. If a proposed implementation is outside the academic level, choose a simpler syllabus-level implementation.

### Handling advanced JavaScript already present

When you find existing advanced or unnecessarily complicated JavaScript:

1. Identify what it does and which page or feature depends on it.
2. Determine whether the behavior is required by the documented CampusOS scope.
3. If the behavior is required, refactor it into simple, syllabus-level Vanilla JavaScript without changing the expected user experience.
4. If the behavior is genuinely outside the approved V1 scope and not required, remove that implementation and its dependent UI carefully.
5. Remove unused imports, dead code, obsolete event listeners, and references left behind by the change.
6. Test affected pages and workflows after refactoring.

**Do not delete a useful or required feature solely because its current implementation is advanced. Simplify the implementation first.** Do not silently remove core project requirements. If scope is unclear, report the uncertainty and ask the owner before removing the feature.

## 4. Incomplete and out-of-scope controls

Some pages may contain buttons, links, menu items, cards, tabs, or other controls for features that are not implemented or are intentionally unavailable in V1.

Do not leave these controls silently broken. Do not make them look functional if they do nothing.

For a control whose feature is intentionally unavailable:

- Keep the control only if it is part of the agreed page structure or useful as a visible placeholder.
- When the user activates it, show a clear browser alert such as:

  `This feature is currently unavailable.`

- Use the alert consistently; do not invent different messages on different pages.
- Do not show this alert for a feature that is supposed to work. Fix the actual functionality instead.
- Do not attach placeholder alerts to a parent container in a way that also fires when users click unrelated child elements.
- Prevent placeholder links from navigating to `#`, reloading the page, or opening a broken route.
- Ensure unavailable controls are identifiable in code and, where appropriate, visually communicate that they are unavailable.
- Do not claim that a placeholder feature is implemented or completed.

Example of a simple, acceptable placeholder:

```javascript
const unavailableButtons = document.querySelectorAll("[data-feature-unavailable]");

unavailableButtons.forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    alert("This feature is currently unavailable.");
  });
});
```

Use this pattern only where it fits the existing page structure. Do not add a global listener that accidentally intercepts working controls. Add `data-feature-unavailable` only to controls that are intentionally unavailable.

Maintain a short list in the final report of every feature left unavailable, including the page and control name.

## 5. Keep the UI simple, consistent, and readable

**Do not prioritize visual redesign over structure and functionality.** The owner wants a simple, clean, good-looking academic project—not elaborate UI.

### General design rules

- Prefer simple layouts with clear spacing and readable text.
- Use Bootstrap 5 components and utilities where they already fit.
- Keep colors, typography, spacing, borders, button styles, and card styles consistent.
- Avoid excessive gradients, shadows, animations, decorative elements, and unnecessary effects.
- Avoid adding new UI libraries or complex CSS frameworks.
- Keep the layout responsive and usable on desktop, tablet, and mobile.
- Do not make every page look different without a real role or page-purpose reason.
- Do not redesign pages unnecessarily when a small correction is enough.

### Navbar and sidebar consistency

- Use a consistent navbar structure and visual style across the application.
- Use a consistent sidebar structure and visual style for dashboard pages.
- Student, Coordinator, and Admin may have different navigation links because their permissions and tasks differ.
- Different links do **not** justify unrelated navbar/sidebar designs.
- Keep active navigation states accurate.
- Ensure all navigation links point to valid pages.
- Login and Register pages may use a simpler public/authentication navbar. They do not need the authenticated dashboard sidebar.
- Do not show authenticated user navigation on Login or Register pages unless the existing approved requirements explicitly call for it.
- Keep shared navigation markup/styles consistent. If the project does not have a safe shared-component mechanism, do not introduce a complicated templating system just to remove duplication.

### CSS maintenance

- Inspect existing CSS before adding new rules.
- Prefer correcting the original rule over appending repeated overrides.
- Remove duplicate, conflicting, unused, and obsolete CSS when safe.
- Avoid `!important` unless there is a clear, documented reason.
- Avoid page-wide selectors that unintentionally break other pages.
- Scope page-specific styles with clear class names.
- Do not use inline styles as a substitute for maintainable CSS.
- Check for horizontal overflow, overlapping elements, broken alignment, and inconsistent spacing.

## 6. HTML structure and page integrity

- Use valid, semantic HTML5.
- Maintain a clear hierarchy of headings and sections.
- Use buttons for actions and links for navigation.
- Give form controls labels and appropriate input types.
- Use unique IDs within each page.
- Ensure every JavaScript selector matches an element that actually exists.
- Ensure every referenced CSS and JavaScript file exists at the referenced path.
- Avoid duplicate IDs, invalid nesting, empty links, and unnecessary wrapper elements.
- Preserve existing page content and functionality unless a change is required and approved.
- Do not replace real page content with generic demo content.

## 7. JavaScript module and DOM connection rules

For every HTML page:

1. Identify the JavaScript entry file used by that page.
2. Confirm the script is loaded with `type="module"` when using ES modules.
3. Verify every relative import/export path and filename, including letter casing.
4. Confirm imported functions are actually exported and used correctly.
5. Confirm DOM selectors match the page's actual IDs/classes.
6. Attach event listeners only after the relevant DOM is available. With module scripts, use an appropriate script placement or a simple `DOMContentLoaded` listener where necessary.
7. Avoid duplicate event listeners and duplicate initialization.
8. Avoid calling functions on missing elements without checking when the element is optional.
9. Check the browser console for syntax errors, failed imports, null-reference errors, and other runtime errors.
10. Verify that a user action produces the expected visible result and data change.

Do not assume that a JavaScript file works merely because it exists or passes a syntax check.

## 8. localStorage rules

`localStorage` is the V1 data-persistence mechanism. Use it consistently and transparently.

- Inspect the existing data model and storage keys before changing them.
- Maintain one agreed key name and data shape for each type of data.
- Do not use different key names for the same concept on different pages.
- Use `JSON.stringify()` when saving arrays/objects and `JSON.parse()` when reading them.
- Handle missing or invalid stored data safely.
- Use simple helper functions for repeated read/write operations if that reduces duplication.
- Do not create multiple competing sources of truth for the same data.
- Keep user roles and permissions consistent across login, dashboards, and management pages.
- Ensure create, read, update, and delete operations update the same stored data.
- Do not claim that data is secure or shared across devices: browser `localStorage` is local to that browser/origin and is not a backend.
- Do not store passwords in plain text or describe this V1 demo authentication as production-secure. If the existing academic demo uses localStorage authentication, document the limitation clearly.
- Avoid wiping all application data during normal initialization or page load.
- Do not silently change storage keys or data shapes without considering existing data and migration/reset implications.

## 9. Functional requirements: test complete workflows

Test real behavior, not just whether functions or buttons exist.

Where those features exist in the project, verify workflows such as:

### Authentication
- Register with valid details.
- Reject invalid or incomplete form data.
- Save the registered user correctly.
- Log in with valid credentials.
- Reject invalid credentials.
- Load the correct role-based dashboard.
- Log out and update the application state correctly.

### Student
- View available clubs and details.
- Join or leave a club if supported.
- View workshops/events.
- Register for or cancel an activity if supported.
- See updated information after navigation or refresh.
- Receive recommendations based on the approved academic recommendation logic.

### Club Coordinator
- Access only the relevant coordinator pages and permitted data.
- Create, edit, and delete supported club events/workshops.
- View and manage members where supported.
- See changes reflected in the relevant student/admin views.

### Admin
- View and manage supported users, clubs, and events.
- Verify changes are reflected in other relevant pages.
- Verify role restrictions and navigation.

Do not invent missing workflows. First confirm that each workflow belongs to the existing project scope.

## 10. Navbar, sidebar, buttons, forms, and links checklist

Inspect every page and every visible interactive control.

For each control, classify it as one of:

- **Working:** the intended action works and has been tested.
- **Unavailable in V1:** intentionally shows the standard unavailable-feature alert.
- **Navigation:** opens the correct existing page or destination.
- **Decorative/non-interactive:** does not pretend to be an actionable control.

Check:

- Buttons do not submit forms accidentally.
- Forms have correct submit handling and validation.
- Links do not point to missing pages or dead `#` destinations.
- Search and filter controls actually change displayed results if presented as functional.
- Tabs, dropdowns, modals, and menus open and close correctly if present.
- Active navbar/sidebar items match the current page.
- Login/Register pages use appropriate public navigation.
- Role-specific links are correct and consistent.

## 11. Required audit process

An audit must distinguish **code presence** from **verified behavior**.

### Audit stages

1. **Repository inventory:** list pages, stylesheets, JavaScript modules, assets, and documentation.
2. **Architecture review:** map each page to its CSS and JavaScript entry files and identify shared dependencies.
3. **HTML inspection:** identify invalid structure, missing elements, duplicate IDs, and broken paths.
4. **CSS inspection:** identify missing styles, conflicts, duplication, overflow, and responsive problems.
5. **JavaScript static review:** inspect syntax, imports, exports, selectors, event listeners, and unused code.
6. **Data review:** inspect localStorage keys, data shapes, and consistency between roles/pages.
7. **Runtime testing:** open pages in a browser and inspect console errors and failed requests.
8. **Interaction testing:** activate real buttons, forms, links, menus, and other controls.
9. **Workflow testing:** complete end-to-end role-based workflows using realistic test data.
10. **Regression testing:** retest related pages after every shared CSS, JavaScript, or data-model change.

### Evidence rules

- A function existing is not proof that a feature works.
- A button having an event listener is not proof that its action works.
- A page loading without an obvious visual error is not proof that its JavaScript works.
- A syntax check is not a browser runtime test.
- A manual test must state what action was performed and what result was observed.
- If a browser test could not be run, mark it **Not tested**—never **Passed**.
- If the environment does not provide browser automation, state that limitation and perform the strongest available checks without pretending they are equivalent.
- Do not report 100% completion unless every in-scope requirement has been verified with evidence.

### Severity labels

Use these consistently:

- **Critical:** core application or role workflow is blocked; data is corrupted or inaccessible.
- **High:** an important feature or page does not work correctly.
- **Medium:** a page/control has a functional or layout defect with a workaround.
- **Low:** minor visual, content, or maintainability issue.

## 12. Safe implementation workflow

Before making changes:

1. Read this file.
2. Inspect the repository structure and existing project documentation.
3. Identify the actual current state; do not assume previous reports are correct.
4. Create a concise plan grouped by shared/root causes, not just by individual pages.
5. Identify which files and workflows may be affected.
6. Preserve existing working behavior.

While making changes:

- Fix root causes rather than adding page-specific patches everywhere.
- Make small, logically grouped changes.
- Reuse existing conventions where they are sound.
- Do not rewrite the entire project without a clear reason.
- Do not add features, libraries, or advanced code without approval.
- Do not remove project requirements to make an audit appear clean.
- Keep the implementation understandable for an academic project.

After making changes:

1. Run available syntax/static checks.
2. Test the affected pages in a browser where possible.
3. Test the complete affected workflow.
4. Retest shared navigation and related pages.
5. Check the console and network/file-loading errors.
6. Update documentation if behavior, scope, or limitations changed.
7. Report exactly what passed, failed, and remains untested.

## 13. Required final report from Codex

After each substantial task, provide a concise but specific report containing:

1. **Files inspected**
2. **Files changed**
3. **Root causes found**
4. **Fixes implemented**
5. **Features removed or simplified**, with reasons
6. **Unavailable V1 features**, including page/control and alert behavior
7. **Tests actually performed**, with the observed result
8. **Tests not performed**, and why
9. **Remaining bugs and risks**, with severity
10. **Next recommended task**

Never hide failures. Never mark a feature complete just because code was added. Never claim that all bugs are fixed unless the relevant pages and workflows have actually been tested.

## 14. Priority order for CampusOS work

Unless the project owner gives a different priority, work in this order:

1. Understand and inventory the complete existing project.
2. Fix broken HTML structure and file references.
3. Establish consistent, simple navbar/sidebar structure.
4. Correct CSS across all pages without unnecessary redesign.
5. Make JavaScript modules load and connect to the correct DOM.
6. Standardize localStorage keys and data structures.
7. Fix and test authentication and role-based access/navigation.
8. Fix existing Student, Coordinator, and Admin workflows.
9. Implement the approved academic workshop recommendation logic at an understandable level.
10. Mark genuinely out-of-scope controls as unavailable using the standard alert.
11. Run complete functional, integration, and regression testing.
12. Produce an evidence-based final audit.

---

## Final rule

**A simple feature that works is better than an advanced feature that is difficult to understand or does not work.**

Keep CampusOS academically appropriate, structurally consistent, visually simple, and functionally reliable. Do not optimize for the appearance of completion. Optimize for verified working behavior.
