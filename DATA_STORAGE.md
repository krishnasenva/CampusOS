# CampusOS — Data and localStorage Standards

> **Purpose:** Document the actual V1 browser data model and prevent different pages from saving and reading incompatible data. Codex must inspect the repository and fill the inventory below with verified facts before changing storage behavior.

## 1. V1 persistence limitation

CampusOS V1 uses browser `localStorage`.

This means:
- Data is stored for the current browser and origin.
- Data is not automatically shared across devices or browsers.
- There is no server-side database in V1.
- Clearing browser storage can remove application data.
- Client-side authentication and role checks are not production security.

Never describe localStorage as a secure backend or cross-device database.

## 2. Inspect before changing

Before modifying storage, search the entire repository for:
- `localStorage`
- `sessionStorage`
- `JSON.parse`
- `JSON.stringify`
- Login and registration code
- Current-user/session code
- User, club, membership, event, workshop, and registration data
- Any initialization or demo-data seeding code

Record the findings in the inventory below. Do not guess key names or object properties.

## 3. Verified storage inventory

| Purpose | Actual key | Data shape | Read by | Written by | Verified? |
|---|---|---|---|---|---|
| Users | `campusos_users` | Array of user objects: `id`, name/email/student ID, role, department, semester, academic track, interest tags, skill level, optional GPA, status | `auth.js`, `userService.js`, role page services | `seedData.js`, `auth.js`, `userService.js` | PASS — registration, profile update, coordinator assignment, and admin reset exercised |
| Current user/session | `campusos_current_user` | One user object; readers resolve its `id` against `campusos_users` | `auth.js`, `sidebar.js`, `navbar.js`, permission checks | `auth.js`, `userService.js`; logout removes only this key | PASS — correct login routing, registration session, and logout exercised |
| Clubs | `campusos_clubs` | Array of club objects; `coordinatorId` and `memberIds` refer to users | `clubService.js`, `membershipService.js`, page services | `seedData.js`, `clubService.js`, `membershipService.js` | PASS — create club and approved membership relationship exercised |
| Membership requests | `campusos_membership_requests` | Array of `{id, clubId, userId, note, status, requestedAt, reviewedBy?, reviewedAt?}` | `membershipService.js`, student/coordinator pages | `seedData.js`, `membershipService.js` | PASS — student request and coordinator approval exercised |
| Events/workshops | `campusos_events` | Array of event objects; includes `clubId`, category, start time, venue, capacity, department/semester eligibility, registration IDs, status | `eventService.js`, recommendation service, role pages | `seedData.js`, `eventService.js` | PASS — create, edit, eligibility, student recommendation, and registration exercised |
| Activity registrations | No separate key; `registeredUserIds` array inside each event | Array of user IDs on an event | `eventService.js`, student/coordinator/admin pages | `eventService.js` | PASS — student registration was read back from the event record |
| Event proposals | `campusos_proposals` | Array with `clubId`, `submittedBy`, proposal details, status, submission/review fields | `eventService.js`, student/coordinator/admin pages | `seedData.js`, `eventService.js` | PASS — selected club and venue persisted; assigned coordinator approved proposal |
| Announcements | `campusos_announcements` | Array with title/body, author, `scope`, optional `clubId`, status, publish time | `announcementService.js`, role pages | `seedData.js`, `announcementService.js` | PASS — Admin campus and Coordinator club announcements were posted, read from the Student view, and checked in stored records |
| Seed marker | `campusos_seeded_v1` | JSON number `1` (raw localStorage string is `1`) | `seedData.js` | `seedData.js` | PASS — first-run marker and explicit reset checked |
| Recommendation preferences | No separate key; stored on user records | `department`, `semester`, `academicTrack`, `interests`; optional `gpa` and `skillLevel` are saved but not used by the current score | `recommendationService.js`, registration/profile pages | `auth.js`, `userService.js` | PASS — registration preferences persisted and changed preferences affected recommendations |

All keys and JSON helpers are centralized in `js/core/storage.js`. The array-aware reader returns its fallback when a present value is malformed or has the wrong top-level type; it logs the condition and does not rewrite the raw value.

`ensureSeedData()` runs only when `campusos_seeded_v1` is genuinely absent. It seeds each collection only if that collection key is missing. Existing valid arrays, malformed raw values, and unrelated localStorage keys are preserved. The explicit Admin reset replaces only the six CampusOS data collections and marker; unrelated keys remain untouched.

Add or remove rows based on actual project data.

## 4. Consistency rules

- One concept must not have multiple competing storage keys.
- All pages must agree on the same object property names and data types.
- Use `JSON.stringify()` for arrays and objects.
- Use `JSON.parse()` when reading JSON.
- Handle missing, empty, or malformed values.
- Avoid silently replacing valid stored data with demo data.
- Do not clear all storage during normal page initialization.
- Use a single agreed representation for user roles.
- Keep references between users, clubs, memberships, events, and registrations consistent with the existing data model.
- When data changes, update all relevant views or reload the relevant data in a predictable way.

## 5. Basic read/write pattern

Use a simple pattern appropriate to the existing project. Example only:

```javascript
function readData(key, defaultValue) {
  const savedData = localStorage.getItem(key);

  if (savedData === null) {
    return defaultValue;
  }

  try {
    return JSON.parse(savedData);
  } catch (error) {
    console.error("Unable to read saved data for:", key, error);
    return defaultValue;
  }
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
```

Do not duplicate helpers unnecessarily. If the project already has a sound helper, reuse it. Do not add a complicated storage abstraction.

## 6. Authentication and role consistency

Inspect the actual login and registration implementation.

Verify:
- Registration saves the expected user fields.
- Login reads from the same user data source.
- Credential matching uses consistent field names.
- The current user/session is stored and read consistently.
- The user's role uses one consistent representation.
- Dashboard routing matches the authenticated role.
- Logout clears the appropriate session/current-user value.
- A user cannot reach another role's UI simply because a navigation link was manually changed, to the extent possible in this client-only demo.

Important: client-side checks can be bypassed. This is an academic demonstration, not secure authorization.

Do not store real passwords in plain text. If the current demo stores passwords in localStorage, flag this as a security limitation and discuss an academically appropriate demonstration-only approach with the owner rather than claiming it is secure.

## 7. Data relationships

Inspect and document how the existing data model represents relationships, such as:
- Student to club membership
- Coordinator to assigned club
- Club to event/workshop
- Student to event/workshop registration
- Academic information/preferences to recommendations

Do not invent relationship fields or IDs. Use the existing approved requirements and implementation.

Where records reference one another, verify that referenced records exist and that updates/deletions do not leave inconsistent data.

## 8. Data initialization and demo records

- Initialize defaults only when the relevant key is genuinely absent.
- Do not overwrite user-created records on every page load.
- Keep demo seed data separate from normal user actions where practical.
- Do not reset storage automatically to make tests pass.
- If a schema change requires a reset or migration, explain the impact and ask before destructive changes.
- Provide a clear manual test reset procedure only if the owner approves it.

## 9. Cross-role consistency tests

Where the corresponding features exist, test:
1. Create or update a record from the responsible role.
2. Navigate to another relevant role/page.
3. Confirm the updated record is read from the same stored data.
4. Refresh the page.
5. Confirm the data remains consistent.
6. Test deletion or cancellation and verify related views update correctly.

Examples include a coordinator publishing an event and a student seeing it, or a student joining a club and the coordinator seeing the membership—only if those workflows are part of the actual scope.

## 10. Data change checklist

- [ ] Existing keys and data shapes were inspected.
- [ ] No duplicate keys represent the same concept.
- [ ] Read and write operations use the same key.
- [ ] JSON parsing handles missing/invalid data.
- [ ] Initialization does not overwrite existing data.
- [ ] Login and dashboard use the same user/session model.
- [ ] Role values are consistent.
- [ ] Cross-page and cross-role data was tested.
- [ ] Refresh persistence was tested.
- [ ] Destructive changes and limitations were documented.

## 11. Completion rule

Do not report storage integration as complete until the relevant data has been created or changed, read by the appropriate pages, and verified after navigation and refresh. If browser testing was not possible, report `Not tested`.

## Student module storage confirmation — 2026-11-27

Student dashboard and pages continue reading/writing the existing user, club, membership-request, event, proposal, and announcement collections described above. Approved club membership remains in each club's `memberIds`; event registration remains in `registeredUserIds`; saved academic preferences remain on the user record. This Student module follow-up added no key and made no schema migration. The legacy seeded attendance-sync announcement remains stored but its unsupported claim is replaced by an accurate limitation in the Student announcement view.
