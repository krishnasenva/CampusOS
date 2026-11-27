# CampusOS — Project Overview

> **Purpose:** Give Codex a reliable description of the academic project. This document describes the intended project scope. Codex must inspect the repository and existing academic documentation before assuming that a listed feature or page already exists.

## 1. Project identity

**Project name:** CampusOS  
**Project type:** MSc IT academic project  
**Project title:** College Club Management System with Academic-Based Smart Workshop Recommendations

CampusOS is a web-based application intended to support college club activities and workshop/event discovery and management through role-based interfaces.

## 2. Technology constraints

The approved V1 stack is:

- HTML5
- CSS3
- Bootstrap 5
- Vanilla JavaScript using ES6 modules
- Browser `localStorage` for persistence
- No backend in V1

Do not introduce a framework, backend, database, build tool, or additional dependency without explicit approval from the project owner.

## 3. User roles

The application has three roles:

### Student
Student-facing functionality may include:
- Registering and logging in
- Viewing available clubs and club details
- Joining clubs where supported
- Viewing workshops and events
- Registering for activities where supported
- Viewing relevant recommendations

### Club Coordinator
Coordinator-facing functionality may include:
- Accessing the coordinator dashboard
- Managing the assigned club, subject to existing permissions
- Creating, updating, or removing supported events/workshops
- Viewing or managing club members where supported

### Admin
Admin-facing functionality may include:
- Accessing the admin dashboard
- Managing users, clubs, events, or other existing administrative records
- Monitoring the application where supported

These are role-level descriptions, not permission to invent features. Inspect existing requirements and implementation before changing role behavior.

## 4. Main project principle

CampusOS must work as one connected application. A change made by one role should appear correctly in other relevant role views when the existing workflow requires it.

Example of a possible connected workflow (verify against the actual scope):

1. A student registers and logs in.
2. The student views clubs and joins a club.
3. A coordinator manages the club or publishes an activity.
4. The student can see the relevant activity and register if registration is supported.
5. The admin can see and manage relevant records if that is part of the existing admin scope.

## 5. Academic-based workshop recommendations

The project title includes Academic-Based Smart Workshop Recommendations.

Codex must:
- Inspect existing project documentation and code to identify the intended recommendation inputs and rules.
- Preserve the approved academic recommendation concept.
- Keep the implementation understandable using basic Vanilla JavaScript.
- Explain the recommendation logic clearly in comments or project documentation where useful.
- Avoid claiming that recommendations are AI-powered or intelligent beyond what the actual implemented algorithm supports.
- Never invent academic fields, scoring rules, eligibility rules, or recommendation criteria. Ask the owner if the requirements are unclear.

## 6. V1 limitations

- `localStorage` is browser- and origin-specific; it is not a shared server database.
- Data does not automatically synchronize across devices or different browsers.
- Client-side role checks and localStorage authentication are suitable only for an academic demonstration, not production security.
- Do not store real passwords in plain text or claim the demo authentication is secure.
- Features that are not part of the approved V1 scope must be clearly identified as unavailable rather than represented as working.

## 7. Repository discovery — Codex must complete this first

Before implementation work, inspect the actual repository and record:

- All HTML pages and their roles
- All CSS files and which pages load them
- All JavaScript modules and each page's entry module
- All assets and external dependencies
- Existing project documentation and requirements
- Existing navigation structure
- Existing localStorage keys and data shapes
- Implemented, partially implemented, unavailable, and missing features

Do not assume folder names or page counts. Record the actual structure in the audit report.

## 8. Scope-change rule

Do not add, remove, or redesign a major feature based only on guesswork.

When a feature is:
- **Required and implemented:** preserve and test it.
- **Required but broken:** repair it.
- **Required but implemented with overly advanced JavaScript:** simplify the implementation without removing the required behavior.
- **Not in V1 scope:** remove it only when safe, or mark its control unavailable using the standard behavior in `AGENTS.md`.
- **Unclear:** report the uncertainty and ask the project owner before making a destructive change.

## 9. Source of truth

Use this priority when project information conflicts:

1. Explicit, current instruction from the project owner
2. Approved project requirements/documentation
3. Existing behavior that is clearly intentional and consistent
4. These guidance documents
5. Codex assumptions

If a conflict remains, explain it rather than silently choosing an interpretation.

## 10. Verified V1 behavior (2026-11-27)

The current browser demo has these connected, implemented workflows:

- Students register with a department, semester, workshop track, skill level, and optional GPA; those values are stored on their user record.
- All demo accounts use the published shared passcode `campusos-demo`. This is a demonstration gate only. It is visible in the client and provides no production authentication or security.
- Students browse clubs and events, request club membership, register for eligible events, cancel their own registrations, submit event proposals, and update their recommendation profile.
- Coordinators can be assigned to more than one club. Their pages provide a club selector and scope management to clubs assigned to their account.
- Coordinators can manage club details and events, review membership requests and event proposals, and publish club announcements.
- Administrators can manage users, clubs, and events, assign coordinators, publish campus announcements, view a live summary, and explicitly reset the demo collections.
- Unsupported controls use the standard unavailable-feature alert, or are removed where the page now renders a supported V1 view.

### Recommendation behavior

Recommendations are deterministic rules, not AI. The service includes only published, future events that match the student's department and semester eligibility. A matching department contributes 40 points, semester eligibility contributes 30 points, and each overlapping event/interest tag contributes 10 points up to 30. This means a department- and semester-eligible event can receive 70% with no matching interest tags. A student with no eligible events gets an empty-state message. The saved academic track helps populate the user's interest tags; GPA and skill level are stored but do not affect the score.

### V1 limits

All data stays in the browser's localStorage for this origin. There is no server synchronization, institutional identity verification, real password, account recovery, SSO, external club chartering, or production authorization. These limitations are also recorded in `CAMPUSOS_FINAL_AUDIT.md`.

## Student module shell and behavior update — 2026-11-27

The 11 Student pages now mount their common navigation through the role-configurable renderer in `js/components/sidebar.js`; Student route links and active states come from one link configuration. `student.js` renders live data from existing services. No localStorage key or record shape was added.

Student behavior verified in an isolated Chrome profile: eligible events and actual recommendation reasons/scores; event detail navigation and registration/cancellation; club request state; calendar month/date selection; profile preferences; joined-club/campus announcement relevance; and proposal submission. Static prototypes and inert calendar sync/week controls were removed from Student page markup. The seeded transcript-sync announcement is displayed with an accurate V1 limitation instead of the unsupported claim.

See `CAMPUSOS_FINAL_AUDIT.md` for the 44 responsive route checks, browser workflow results, screenshot limitation, and unavailable features.
