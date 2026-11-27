# CampusOS — JavaScript Standards

> **Purpose:** Keep all JavaScript understandable, maintainable, and appropriate for an MSc IT academic project. Read together with `AGENTS.md`.

## 1. Approved JavaScript approach

Use Vanilla JavaScript and ES6 modules. Prefer straightforward code that a student with basic JavaScript knowledge and DOM-manipulation experience can understand.

Prefer:
- `const` and `let`
- Strings, numbers, booleans, arrays, and plain objects
- Named functions and simple arrow functions
- Function parameters and return values
- `if`, `else if`, `else`, and `switch`
- `for`, `while`, and `for...of`
- Clear, basic array methods such as `forEach`, `map`, `filter`, and `find`
- DOM selection and manipulation
- `addEventListener`
- Basic form validation
- ES module `import` and `export`
- `localStorage`, `JSON.stringify`, and `JSON.parse`
- Simple `try...catch` when there is a real failure case to handle

Do not use a more advanced technique when a simple one is sufficient.

## 2. Avoid unnecessary advanced techniques

Unless the owner explicitly approves them, do not introduce:
- Complex class hierarchies or inheritance
- Custom frameworks or reactive/state-management systems
- Complex closures, currying, decorators, generators, or metaprogramming
- `Proxy`, `Reflect`, or unnecessary symbols
- Complex recursion or functional-programming abstractions
- Event buses, dependency-injection frameworks, or elaborate design patterns
- Web Workers, service workers, WebSockets, or background processing
- Unnecessary promises, promise chains, or `async`/`await`
- Dynamic code execution such as `eval` or `Function`
- New third-party JavaScript libraries

This does not prohibit normal browser APIs that are genuinely needed. Choose the simplest syllabus-appropriate solution.

## 3. Refactor before removing functionality

When advanced code is found:

1. Identify what it does.
2. Find every page/module that depends on it.
3. Check whether the behavior is part of the approved project scope.
4. If required, replace the advanced implementation with a simpler one while preserving behavior.
5. If not required and outside V1 scope, remove it only after checking dependencies and asking the owner when scope is unclear.
6. Remove dead imports, unused functions, stale listeners, and orphaned markup safely.
7. Test all affected pages and workflows.

Do not remove a required feature merely because its current code is difficult.

## 4. ES module rules

For each page:
- Identify its JavaScript entry module.
- Load ES modules using `<script type="module">`.
- Check every import/export name and relative path.
- Match file-name casing exactly.
- Avoid circular imports.
- Keep module responsibilities clear and small.
- Do not create a large abstraction layer for a small academic project.
- Do not initialize the same page behavior more than once.

Example:

```html
<script type="module" src="../js/student/dashboard.js"></script>
```

The path above is only an example. Use the real path relative to the actual HTML file.

## 5. DOM and event handling

- Confirm selectors match actual HTML IDs/classes.
- Use unique IDs on each page.
- Attach listeners after the relevant elements exist.
- Use the module script's placement appropriately or use `DOMContentLoaded` when necessary.
- Check for missing optional elements before using them.
- Avoid duplicate listeners.
- Use `event.preventDefault()` for form/link behavior only when appropriate.
- Use buttons for actions and anchors for navigation.
- Do not attach a listener to a broad parent if it causes unrelated child actions to fire.
- Avoid unsafe `innerHTML` when text can be inserted using `textContent`.

## 6. Forms and validation

For each form:
- Select the correct form element.
- Listen for its `submit` event.
- Prevent default submission only when handling it in JavaScript.
- Validate required fields and basic formats.
- Show clear feedback for invalid input.
- Do not silently discard user input.
- Prevent duplicate submissions where relevant using a simple approach.
- Save data only after validation succeeds.

Validation is client-side convenience, not a security boundary.

## 7. localStorage usage

- Read the existing data model before changing it.
- Use the agreed keys and object shapes in `DATA_STORAGE.md`.
- Store objects/arrays with `JSON.stringify`.
- Parse stored JSON carefully.
- Handle missing or malformed values.
- Do not clear all storage on every page load.
- Do not use different keys for the same concept.
- Keep create/read/update/delete operations consistent.
- Update the relevant views after data changes.
- Consider existing stored data before changing a key or data shape.

Do not invent storage keys in this document. Record the actual agreed keys in `DATA_STORAGE.md` after repository inspection.

## 8. Error handling and debugging

During development:
- Check the browser console.
- Fix syntax errors and failed module imports.
- Investigate null element references.
- Check event listeners and form submission behavior.
- Use clear error messages where useful.
- Do not hide errors with empty `catch` blocks.
- Do not use alerts for ordinary successful actions unless the existing UX requires them.

The standard unavailable-feature alert is defined in `AGENTS.md`.

## 9. Code readability

- Use descriptive names such as `studentForm`, `saveEvent`, and `getCurrentUser`.
- Avoid cryptic abbreviations.
- Keep functions focused on one clear task.
- Avoid unnecessarily long functions.
- Add comments to explain non-obvious business logic, not every line.
- Remove commented-out abandoned code after confirming it is no longer needed.
- Avoid duplicating the same logic across pages when a small shared helper is practical.

## 10. Required JavaScript review for every changed page

- [ ] Correct module entry file is loaded.
- [ ] All imports and exports resolve.
- [ ] Selectors match the HTML.
- [ ] No duplicate IDs or duplicate event listeners.
- [ ] Buttons and forms perform their intended action.
- [ ] Validation works for valid and invalid input.
- [ ] localStorage uses the agreed keys and data shapes.
- [ ] Missing data does not crash the page.
- [ ] Browser console has no new errors.
- [ ] The actual workflow was tested, or explicitly marked Not tested.

## 11. Completion rule

A JavaScript feature is complete only when its behavior has been exercised in the browser and the expected result has been observed. A function existing, an event listener being attached, or a syntax check passing is not sufficient evidence.

## 12. Current project review (2026-11-27)

The three role page modules no longer use custom `campusos:refresh` events or `Array.reduce()` for page updates/counts. After a successful list mutation they reload the current page so the stored data is read again by the normal page renderer. Short local redraws remain for forms where they are easier to follow. Existing object spread and optional chaining are retained where they keep field updates or optional DOM access readable; no new framework, package, or advanced asynchronous layer was added.

## Student module JavaScript update — 2026-11-27

The Student sidebar/header are rendered by the shared role-configured `renderRoleChrome` function; `renderStudentChrome` passes the Student role configuration without changing Coordinator/Admin initialization. Student content uses existing club, membership, event, proposal, announcement, profile, and recommendation services. Calendar navigation and date selection use ordinary DOM event listeners. Confirmations guard Student club-leave and event-cancel actions. No new storage key, framework, package, or asynchronous architecture was introduced.

All 25 JavaScript modules pass `node --check`. The Student module was also exercised in a browser: all 11 pages at four widths, event registration/cancel, calendar selection, search, profile save, membership request, proposal submission, and logout had the results recorded in `CAMPUSOS_FINAL_AUDIT.md`.
