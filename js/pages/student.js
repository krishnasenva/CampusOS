import { ensureSeedData } from "../data/seedData.js";
import { ROLES, guardProtectedPage } from "../core/auth.js";
import { createEl, getQueryParam, getPageFileName, createActionButton } from "../core/dom.js";
import { initDashboardChrome, renderStudentChrome } from "../components/sidebar.js";
import { showFeedbackBanner, wireUnavailableFeatures } from "../components/notifications.js";
import { getClubs, getClubById } from "../services/clubService.js";
import {
    getClubsForUser,
    getMembershipRequests,
    requestToJoinClub,
    leaveClub
} from "../services/membershipService.js";
import {
    getEvents,
    getEventById,
    getEventsForUser,
    registerForEvent,
    unregisterFromEvent,
    createProposal,
    getProposals
} from "../services/eventService.js";
import { getRecommendedWorkshopsForStudent } from "../services/recommendationService.js";
import { getAnnouncements } from "../services/announcementService.js";
import { getUserById, updateUserProfile } from "../services/userService.js";
import { formatDisplayDate, formatDisplayTime, getDateBoxParts } from "../utils/dateUtils.js";
import { ACADEMIC_DEPARTMENTS, WORKSHOP_TOPICS } from "../data/workshopTopics.js";

function createStudentTablePage(title, description, headers) {
    const main = document.querySelector("main");
    if (!main) return null;

    main.textContent = "";
    main.append(
        createEl("h1", "h4 fw-bold mb-0", title),
        createEl("p", "text-muted mb-0", description)
    );
    const card = createEl("section", "dashboard-card table-scroll");
    const table = createEl("table", "table admin-table align-middle mb-0");
    const head = createEl("thead");
    const headerRow = createEl("tr");
    headers.forEach((label) => headerRow.appendChild(createEl("th", "", label)));
    head.appendChild(headerRow);
    const tbody = createEl("tbody");
    table.append(head, tbody);
    card.appendChild(table);
    main.appendChild(card);
    return tbody;
}

function renderStudentDashboard(user) {
    const joinedClubs = getClubsForUser(user.id);
    const recommendations = getRecommendedWorkshopsForStudent(user);
    const upcomingEvents = recommendations
        .map((item) => item.event)
        .sort((first, second) => new Date(first.startAt) - new Date(second.startAt));
    const pendingRequests = getMembershipRequests().filter(
        (req) => req.userId === user.id && req.status === "pending"
    );

    document.getElementById("studentJoinedClubsCount").textContent = String(joinedClubs.length);
    document.getElementById("studentUpcomingEventsCount").textContent = String(upcomingEvents.length);
    document.getElementById("studentPendingRequestsCount").textContent = String(pendingRequests.length);
    document.getElementById("studentWelcomeTitle").textContent = `Welcome back, ${user.name}!`;
    document.getElementById("studentWelcomeDetails").textContent =
        `${user.department || "Department not set"} • Semester ${user.semester || "Not set"}`;
    document.getElementById("studentSemesterBadge").textContent = `Semester ${user.semester || "—"}`;

    renderStudentUpcomingEvents(user, upcomingEvents);
    renderStudentDashboardRecommendations(recommendations);
    wireStudentDashboardSearch();
}

function getEventRegistrationStatus(event, user) {
    const registeredUserIds = Array.isArray(event.registeredUserIds)
        ? event.registeredUserIds
        : [];

    if (registeredUserIds.includes(user.id)) {
        return { label: "Registered", className: "badge-success" };
    }
    if (registeredUserIds.length >= Number(event.capacity)) {
        return { label: "Full", className: "badge-warning" };
    }
    return { label: "Registration open", className: "badge-primary" };
}

function renderStudentUpcomingEvents(user, events) {
    const container = document.getElementById("studentUpcomingEvents");
    container.textContent = "";

    if (events.length === 0) {
        container.appendChild(createEl(
            "p",
            "text-muted mb-0 py-3",
            "There are no upcoming published events that match your department and semester."
        ));
        return;
    }

    events.slice(0, 4).forEach((event) => {
        const club = getClubById(event.clubId);
        const dateParts = getDateBoxParts(event.startAt);
        const status = getEventRegistrationStatus(event, user);
        const row = createEl("article", "list-row student-dashboard-item");
        row.dataset.dashboardSearchText = `${event.title} ${club ? club.name : ""}`.toLowerCase();

        const dateBox = createEl("div", "date-box");
        dateBox.append(createEl("strong", "", dateParts.day), createEl("span", "", dateParts.month));

        const details = createEl("div", "student-dashboard-item-details");
        const eventLink = createEl("a", "student-dashboard-event-link", event.title);
        eventLink.href = `event-details.html?id=${encodeURIComponent(event.id)}`;
        details.append(
            eventLink,
            createEl("p", "", `${club ? club.name : "Campus event"} • ${formatDisplayDate(event.startAt)} at ${formatDisplayTime(event.startAt)}`)
        );

        row.append(dateBox, details, createEl("span", `badge ${status.className}`, status.label));
        container.appendChild(row);
    });
}

function renderStudentDashboardRecommendations(recommendations) {
    const container = document.getElementById("studentRecommendations");
    container.textContent = "";

    if (recommendations.length === 0) {
        container.appendChild(createEl(
            "p",
            "text-muted mb-0 py-3",
            "No eligible workshops match your saved department and semester preferences yet."
        ));
        return;
    }

    recommendations.slice(0, 3).forEach((item) => {
        const event = item.event;
        const club = getClubById(event.clubId);
        const row = createEl("article", "recommendation student-dashboard-item");
        row.dataset.dashboardSearchText = `${event.title} ${club ? club.name : ""} ${item.reasons.join(" ")}`.toLowerCase();

        const details = createEl("div");
        const eventLink = createEl("a", "student-dashboard-event-link", event.title);
        eventLink.href = `event-details.html?id=${encodeURIComponent(event.id)}`;
        details.append(
            eventLink,
            createEl("p", "", `${club ? club.name : "Campus event"} • ${item.reasons.join(" • ")}`)
        );

        const score = createEl("span", "badge badge-primary student-recommendation-score", `${item.matchScore}% match`);
        row.append(details, score);
        container.appendChild(row);
    });
}

function wireStudentDashboardSearch() {
    const searchInput = document.getElementById("studentDashboardSearch");
    const noResults = document.getElementById("studentDashboardSearchEmpty");

    searchInput.addEventListener("input", () => {
        const searchText = searchInput.value.trim().toLowerCase();
        const items = document.querySelectorAll(".student-dashboard-item[data-dashboard-search-text]");
        let visibleCount = 0;

        items.forEach((item) => {
            const matches = !searchText || item.dataset.dashboardSearchText.includes(searchText);
            item.hidden = !matches;
            if (matches) visibleCount += 1;
        });

        noResults.hidden = searchText === "" || visibleCount > 0;
    });
}

function renderStudentMyClubs(user) {
    const main = document.querySelector("main");
    if (!main) return;

    let container = document.getElementById("studentClubsDynamic");
    if (!container) {
        container = createEl("section", "mt-4");
        container.id = "studentClubsDynamic";
        main.textContent = "";
        main.appendChild(container);
    }

    const draw = () => {
        container.textContent = "";
        const myClubs = getClubsForUser(user.id);
        const allClubs = getClubs().filter((c) => c.status === "active");
        const requests = getMembershipRequests().filter((r) => r.userId === user.id && r.status === "pending");

        const myHeader = createEl("h2", "h5 fw-bold mb-3", `My Joined Clubs (${myClubs.length})`);
        container.appendChild(myHeader);

        if (myClubs.length === 0) {
            container.appendChild(createEl("p", "text-muted mb-4", "You have not joined any clubs yet. Browse active chapters below."));
        } else {
            const row = createEl("div", "row g-3 mb-4");
            myClubs.forEach((club) => {
                const col = createEl("div", "col-md-6 col-lg-4");
                const card = createEl("article", "dashboard-card h-100 d-flex flex-column justify-content-between");
                const top = createEl("div");
                top.append(
                    createEl("span", "badge badge-success mb-2", "Active Member"),
                    createEl("h3", "h6 fw-bold", club.name),
                    createEl("p", "small text-muted", club.description)
                );
                const actions = createEl("div", "d-flex gap-2 mt-3");
                const detailsLink = createEl("a", "btn btn-sm btn-outline-primary", "Details");
                detailsLink.href = `club-details.html?id=${encodeURIComponent(club.id)}`;
                const leaveBtn = createActionButton({
                    label: "Leave Club",
                    action: "leave-club",
                    dataset: { clubId: club.id },
                    className: "btn btn-sm btn-outline-danger"
                });
                actions.append(detailsLink, leaveBtn);
                card.append(top, actions);
                col.appendChild(card);
                row.appendChild(col);
            });
            container.appendChild(row);
        }

        const otherClubs = allClubs.filter((c) => !Array.isArray(c.memberIds) || !c.memberIds.includes(user.id));
        container.appendChild(createEl("h2", "h5 fw-bold mb-3", "Discover & Join Clubs"));
        const otherRow = createEl("div", "row g-3");
        otherClubs.forEach((club) => {
            const isPending = requests.some((r) => r.clubId === club.id);
            const col = createEl("div", "col-md-6 col-lg-4");
            const card = createEl("article", "dashboard-card h-100 d-flex flex-column justify-content-between");
            const top = createEl("div");
            top.append(
                createEl("span", "badge badge-neutral mb-2", club.category),
                createEl("h3", "h6 fw-bold", club.name),
                createEl("p", "small text-muted", club.description)
            );
            const actions = createEl("div", "d-flex gap-2 mt-3");
            const detailsLink = createEl("a", "btn btn-sm btn-outline-secondary", "View");
            detailsLink.href = `club-details.html?id=${encodeURIComponent(club.id)}`;
            const joinBtn = createActionButton({
                label: isPending ? "Request Pending" : "Request to Join",
                action: "join-club",
                dataset: { clubId: club.id },
                className: "btn btn-sm btn-primary",
                disabled: isPending
            });
            actions.append(detailsLink, joinBtn);
            card.append(top, actions);
            col.appendChild(card);
            otherRow.appendChild(col);
        });
        container.appendChild(otherRow);
    };

    draw();
}

function renderStudentClubDetails(user) {
    const clubId = getQueryParam("id");
    const club = getClubById(clubId);
    const main = document.querySelector("main");
    if (!main) return;

    main.textContent = "";
    if (!club) {
        main.appendChild(createEl("div", "alert alert-warning", "Club not found."));
        return;
    }

    const card = createEl("section", "dashboard-card");
    const isMember = Array.isArray(club.memberIds) && club.memberIds.includes(user.id);
    const isPending = getMembershipRequests(club.id).some(
        (r) => r.userId === user.id && r.status === "pending"
    );

    const coordinator = getUserById(club.coordinatorId);
    card.append(
        createEl("span", "badge badge-primary mb-2", club.category),
        createEl("h1", "h3 fw-bold", club.name),
        createEl("p", "text-muted", club.description),
        createEl("p", "small fw-semibold", `Active Members: ${Array.isArray(club.memberIds) ? club.memberIds.length : 0} • Department: ${club.department || "Open to all"}`),
        createEl("p", "small", `Coordinator: ${coordinator ? coordinator.name : "Not assigned"}`)
    );

    const feedback = createEl("div", "d-none");
    const btn = isMember
        ? createActionButton({ label: "Leave Club", action: "leave-club", dataset: { clubId: club.id }, className: "btn btn-outline-danger" })
        : createActionButton({ label: isPending ? "Request Pending" : "Request to Join", action: "join-club", dataset: { clubId: club.id }, className: "btn btn-primary", disabled: isPending });

    const backLink = createEl("a", "btn btn-link mt-2", "Back to My Clubs");
    backLink.href = "my-clubs.html";
    card.append(btn, backLink, feedback);
    main.appendChild(card);
}

function renderStudentMyEvents(user) {
    const tbody = createStudentTablePage(
        "My Event Registrations",
        "Upcoming events you have registered to attend.",
        ["Event", "Club", "Date and time", "Venue", "Action"]
    );
    if (!tbody) return;

    const draw = () => {
        const myEvents = getEventsForUser(user.id).filter((event) => new Date(event.startAt).getTime() > Date.now());
        tbody.textContent = "";

        if (myEvents.length === 0) {
            const tr = createEl("tr");
            const td = createEl("td", "text-muted text-center py-4", "You are not registered for any upcoming events yet.");
            td.colSpan = 5;
            tr.appendChild(td);
            tbody.appendChild(tr);
            return;
        }

        myEvents.forEach((ev) => {
            const club = getClubById(ev.clubId);
            const tr = createEl("tr");
            const titleCell = createEl("td", "fw-semibold");
            const detailsLink = createEl("a", "", ev.title);
            detailsLink.href = `event-details.html?id=${encodeURIComponent(ev.id)}`;
            titleCell.appendChild(detailsLink);
            tr.append(
                titleCell,
                createEl("td", "", club ? club.name : "CampusOS"),
                createEl("td", "", `${formatDisplayDate(ev.startAt)} ${formatDisplayTime(ev.startAt)}`),
                createEl("td", "", ev.venue)
            );
            const actionTd = createEl("td");
            actionTd.appendChild(
                createActionButton({
                    label: "Cancel Registration",
                    action: "unregister-event",
                    dataset: { eventId: ev.id },
                    className: "btn btn-sm btn-outline-danger"
                })
            );
            tr.appendChild(actionTd);
            tbody.appendChild(tr);
        });
    };

    draw();
}

function renderStudentEventDetails(user) {
    const eventId = getQueryParam("id");
    const ev = getEventById(eventId);
    const main = document.querySelector("main");
    if (!main) return;

    main.textContent = "";
    if (!ev) {
        main.appendChild(createEl("div", "alert alert-warning", "Event not found."));
        return;
    }

    const club = getClubById(ev.clubId);
    const registeredUserIds = Array.isArray(ev.registeredUserIds) ? ev.registeredUserIds : [];
    const isReg = registeredUserIds.includes(user.id);
    const seatsLeft = Math.max(0, Number(ev.capacity || 0) - registeredUserIds.length);
    const isUpcoming = new Date(ev.startAt).getTime() > Date.now();
    const departmentAllowed = !Array.isArray(ev.targetDepartments) || ev.targetDepartments.length === 0
        || ev.targetDepartments.includes(user.department);
    const semester = Number(user.semester) || 1;
    const semesterAllowed = semester >= (Number(ev.minSemester) || 1) && semester <= (Number(ev.maxSemester) || 8);

    const card = createEl("section", "dashboard-card");
    card.append(
        createEl("span", "badge badge-primary mb-2", ev.category),
        createEl("h1", "h3 fw-bold", ev.title),
        createEl("p", "text-muted", ev.description),
        createEl("p", "small", `Hosted by: ${club ? club.name : "CampusOS"}`),
        createEl("p", "small", `When: ${formatDisplayDate(ev.startAt)} at ${formatDisplayTime(ev.startAt)}`),
        createEl("p", "small", `Venue: ${ev.venue} • Seats Left: ${seatsLeft} / ${ev.capacity}`),
        createEl("p", "small mb-3", `Eligibility: ${departmentAllowed ? "Department eligible" : "Your department is not eligible"}; ${semesterAllowed ? `Semester ${semester} eligible` : `Open to semesters ${ev.minSemester || 1}–${ev.maxSemester || 8}`}.`)
    );

    const canRegister = ev.status === "published" && isUpcoming && departmentAllowed && semesterAllowed && seatsLeft > 0;
    const btn = isReg
        ? createActionButton({ label: "Cancel Registration", action: "unregister-event", dataset: { eventId: ev.id }, className: "btn btn-outline-danger" })
        : createActionButton({
            label: ev.status !== "published" ? "Unavailable" : !isUpcoming ? "Registration closed" : !departmentAllowed || !semesterAllowed ? "Not eligible" : seatsLeft === 0 ? "Full" : "Register Now",
            action: "register-event",
            dataset: { eventId: ev.id },
            className: "btn btn-primary",
            disabled: !canRegister
        });

    const backLink = createEl("a", "btn btn-link", "Back to My Events");
    backLink.href = "my-events.html";
    card.append(btn, backLink);
    main.appendChild(card);
}

function renderRecommendationsPage(user) {
    const main = document.querySelector("main");
    if (!main) return;
    main.textContent = "";
    main.append(
        createEl("h1", "h4 fw-bold mb-0", "Recommended Workshops"),
        createEl("p", "text-muted mb-0", "Recommendations use your saved department, semester, and interest tags.")
    );
    const container = createEl("div", "row g-3");
    container.id = "recommendationsList";
    main.appendChild(container);

    const draw = () => {
        const recommendations = getRecommendedWorkshopsForStudent(user);
        container.textContent = "";

        if (recommendations.length === 0) {
            const col = createEl("div", "col-12");
            col.appendChild(
                createEl(
                    "div",
                    "dashboard-card text-muted",
                    "No eligible upcoming workshops match your current department and semester profile."
                )
            );
            container.appendChild(col);
            return;
        }

        recommendations.forEach(({ event, matchScore, reasons }) => {
            const col = createEl("div", "col-md-6 col-lg-4");
            const card = createEl("article", "dashboard-card h-100 d-flex flex-column justify-content-between");
            const body = createEl("div");

            const top = createEl("div", "d-flex justify-content-between align-items-center mb-2");
            top.append(
                createEl("span", "badge badge-primary", `${matchScore}% Match`),
                createEl("span", "badge badge-neutral", event.category)
            );

            const title = createEl("h3", "h6 fw-bold mb-1", event.title);
            const meta = createEl("p", "small text-muted mb-2", `${formatDisplayDate(event.startAt)} • ${event.venue}`);
            const reasonEl = createEl("p", "small text-success mb-3", reasons.join(" • "));

            body.append(top, title, meta, reasonEl);

            const registeredUserIds = Array.isArray(event.registeredUserIds) ? event.registeredUserIds : [];
            const isReg = registeredUserIds.includes(user.id);
            const seatsLeft = Math.max(0, event.capacity - registeredUserIds.length);
            const detailsLink = createEl("a", "btn btn-sm btn-outline-secondary w-100 mb-2", "Event details");
            detailsLink.href = `event-details.html?id=${encodeURIComponent(event.id)}`;
            const btn = createActionButton({
                label: isReg ? "Registered" : seatsLeft === 0 ? "Event Full" : "Register Now",
                action: "register-event",
                dataset: { eventId: event.id },
                className: isReg ? "btn btn-sm btn-success w-100" : "btn btn-sm btn-primary w-100",
                disabled: isReg || seatsLeft === 0
            });

            card.append(body, detailsLink, btn);
            col.appendChild(card);
            container.appendChild(col);
        });
    };

    draw();
}

function getCalendarDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function renderStudentCalendar(user) {
    const main = document.querySelector("main");
    if (!main) return;
    main.textContent = "";

    const calendar = createEl("section", "dashboard-card student-calendar");
    const heading = createEl("div", "student-calendar-heading");
    const monthLabel = createEl("h2", "h5 fw-bold mb-0");
    const controls = createEl("div", "student-calendar-controls");
    const previous = createEl("button", "btn btn-sm btn-outline-secondary", "Previous month");
    previous.type = "button";
    const today = createEl("button", "btn btn-sm btn-outline-primary", "Today");
    today.type = "button";
    const next = createEl("button", "btn btn-sm btn-outline-secondary", "Next month");
    next.type = "button";
    controls.append(previous, today, next);
    heading.append(monthLabel, controls);

    const weekdays = createEl("div", "student-calendar-weekdays");
    ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].forEach((day) => {
        weekdays.appendChild(createEl("span", "", day));
    });
    const daysGrid = createEl("div", "student-calendar-grid");
    const selectedHeading = createEl("h3", "h6 fw-bold mt-4", "Events on selected date");
    const selectedEvents = createEl("div", "student-calendar-events", "Choose a date to view events.");
    calendar.append(heading, weekdays, daysGrid, selectedHeading, selectedEvents);
    main.appendChild(calendar);

    const todayDate = new Date();
    const viewDate = new Date(todayDate.getFullYear(), todayDate.getMonth(), 1);
    let selectedDateKey = getCalendarDateKey(todayDate);
    const availableEvents = getEvents().filter((event) => {
        if (event.status !== "published" || new Date(event.startAt).getTime() <= Date.now()) return false;
        const targets = Array.isArray(event.targetDepartments) ? event.targetDepartments : [];
        const semester = Number(user.semester) || 1;
        return (targets.length === 0 || targets.includes(user.department))
            && semester >= (Number(event.minSemester) || 1)
            && semester <= (Number(event.maxSemester) || 8);
    });

    const drawSelectedEvents = () => {
        const selected = availableEvents.filter((event) => getCalendarDateKey(new Date(event.startAt)) === selectedDateKey);
        selectedEvents.textContent = "";
        if (selected.length === 0) {
            selectedEvents.appendChild(createEl("p", "text-muted mb-0", "No eligible upcoming events on this date."));
            return;
        }
        selected.forEach((event) => {
            const row = createEl("article", "student-calendar-event");
            const title = createEl("a", "fw-semibold", event.title);
            title.href = `event-details.html?id=${encodeURIComponent(event.id)}`;
            const club = getClubById(event.clubId);
            const registeredUserIds = Array.isArray(event.registeredUserIds) ? event.registeredUserIds : [];
            const registrationStatus = registeredUserIds.includes(user.id)
                ? "Registered"
                : registeredUserIds.length >= Number(event.capacity)
                    ? "Full"
                    : "Open";
            row.append(title, createEl("p", "small text-muted mb-0", `${club ? club.name : "Campus event"} • ${formatDisplayTime(event.startAt)} • ${event.venue}`), createEl("span", "badge badge-neutral", registrationStatus));
            selectedEvents.appendChild(row);
        });
    };

    const drawMonth = () => {
        monthLabel.textContent = viewDate.toLocaleDateString(undefined, { month: "long", year: "numeric" });
        daysGrid.textContent = "";
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth();
        const firstWeekday = new Date(year, month, 1).getDay();
        const dayCount = new Date(year, month + 1, 0).getDate();
        for (let empty = 0; empty < firstWeekday; empty += 1) {
            const blank = createEl("span", "student-calendar-blank");
            blank.setAttribute("aria-hidden", "true");
            daysGrid.appendChild(blank);
        }
        for (let number = 1; number <= dayCount; number += 1) {
            const date = new Date(year, month, number);
            const key = getCalendarDateKey(date);
            const eventsOnDay = availableEvents.filter((event) => getCalendarDateKey(new Date(event.startAt)) === key);
            const dayButton = createEl("button", "student-calendar-day", String(number));
            dayButton.type = "button";
            dayButton.setAttribute("aria-label", `${date.toLocaleDateString()}${eventsOnDay.length ? `, ${eventsOnDay.length} event${eventsOnDay.length === 1 ? "" : "s"}` : ""}`);
            if (key === getCalendarDateKey(todayDate)) dayButton.classList.add("is-today");
            if (key === selectedDateKey) dayButton.classList.add("is-selected");
            if (eventsOnDay.length) dayButton.appendChild(createEl("span", "student-calendar-dot", `${eventsOnDay.length} event${eventsOnDay.length === 1 ? "" : "s"}`));
            dayButton.addEventListener("click", () => {
                selectedDateKey = key;
                drawMonth();
                drawSelectedEvents();
            });
            daysGrid.appendChild(dayButton);
        }
        drawSelectedEvents();
    };

    previous.addEventListener("click", () => {
        viewDate.setMonth(viewDate.getMonth() - 1);
        selectedDateKey = getCalendarDateKey(viewDate);
        drawMonth();
    });
    next.addEventListener("click", () => {
        viewDate.setMonth(viewDate.getMonth() + 1);
        selectedDateKey = getCalendarDateKey(viewDate);
        drawMonth();
    });
    today.addEventListener("click", () => {
        viewDate.setFullYear(todayDate.getFullYear(), todayDate.getMonth(), 1);
        selectedDateKey = getCalendarDateKey(todayDate);
        drawMonth();
    });
    drawMonth();
}

function renderStudentProposals(user) {
    const tbody = createStudentTablePage(
        "My Event Proposals",
        "Check the review status of your submitted event proposals.",
        ["Proposal", "Club", "Proposed date", "Submitted", "Review", "Status"]
    );
    if (!tbody) return;

    const mine = getProposals().filter((p) => p.submittedBy === user.id);
    tbody.textContent = "";

    if (mine.length === 0) {
        const tr = createEl("tr");
        const td = createEl("td", "text-muted text-center py-4", "You have not submitted any event proposals yet.");
        td.colSpan = 6;
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
    }

    mine.forEach((p) => {
        const tr = createEl("tr");
        const badgeClass = p.status === "approved" ? "badge-success" : p.status === "rejected" ? "badge-neutral" : "badge-warning";
        const statusTd = createEl("td");
        statusTd.appendChild(createEl("span", `badge ${badgeClass}`, p.status));
        const club = getClubById(p.clubId);
        tr.append(
            createEl("td", "fw-semibold", p.title),
            createEl("td", "", club ? club.name : "Club unavailable"),
            createEl("td", "", formatDisplayDate(p.proposedDate)),
            createEl("td", "", formatDisplayDate(p.submittedAt)),
            createEl("td", "", p.reviewNote || "—"),
            statusTd
        );
        tbody.appendChild(tr);
    });
}

function renderStudentAnnouncements(user) {
    const main = document.querySelector("main");
    if (!main) return;

    let box = document.getElementById("studentAnnouncementsList");
    if (!box) {
        box = createEl("section", "d-flex flex-column gap-3");
        box.id = "studentAnnouncementsList";
        main.textContent = "";
        main.appendChild(box);
    }

    const joinedClubIds = getClubsForUser(user.id).map((club) => club.id);
    const list = getAnnouncements(true).filter((announcement) =>
        announcement.scope === "campus" || joinedClubIds.includes(announcement.clubId)
    );
    box.textContent = "";
    box.appendChild(createEl("h1", "h4 fw-bold mb-2", "Campus & Club Announcements"));

    if (list.length === 0) {
        box.appendChild(createEl("p", "text-muted", "No announcements published."));
        return;
    }

    list.forEach((ann) => {
        const card = createEl("article", "dashboard-card");
        const author = getUserById(ann.authorId);
        const club = ann.clubId ? getClubById(ann.clubId) : null;
        const message = ann.id === "ann-002"
            ? "This saved announcement describes an attendance credit sync. CampusOS V1 does not track attendance or record transcript credit."
            : ann.body;
        card.append(
            createEl("span", "badge badge-primary mb-2", ann.scope === "campus" ? "Campus-Wide" : `${club ? club.name : "Club"} Notice`),
            createEl("h2", "h6 fw-bold", ann.title),
            createEl("p", "mb-1", message),
            createEl("small", "text-muted", `By ${author ? author.name : "CampusOS"} • Published ${formatDisplayDate(ann.publishedAt)}`)
        );
        box.appendChild(card);
    });
}

function wireProposalForm() {
    const form = document.querySelector("form");
    if (!form) return;

    const clubSelect = form.querySelector("#hostClub");
    if (clubSelect) {
        clubSelect.textContent = "";
        const placeholder = createEl("option", "", "Choose a club");
        placeholder.value = "";
        clubSelect.appendChild(placeholder);
        getClubs().filter((club) => club.status === "active").forEach((club) => {
            const option = createEl("option", "", club.name);
            option.value = club.id;
            clubSelect.appendChild(option);
        });
    }

    const feedback = createEl("div", "d-none");
    const dateInput = form.querySelector("#eventDate");
    if (dateInput) {
        const today = new Date();
        dateInput.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    }
    form.prepend(feedback);

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const title = form.querySelector("#eventTitle")?.value || "";
        const description = form.querySelector("#eventDescription")?.value || "";
        const date = dateInput?.value || "";
        const startTime = form.querySelector("#startTime")?.value || "";
        const proposedDate = date && startTime ? `${date}T${startTime}` : date;
        const venue = form.querySelector("#eventVenue")?.value || "";
        const capacity = form.querySelector("#capacity")?.value || "";
        const category = form.querySelector("#eventCategory")?.value || "";

        if (!proposedDate || new Date(proposedDate).getTime() <= Date.now()) {
            showFeedbackBanner(feedback, "Choose a proposed date and time in the future.", "error");
            return;
        }

        const res = createProposal({
            clubId: clubSelect?.value || "",
            title,
            category,
            description,
            proposedDate,
            venue,
            estimatedCapacity: capacity
        });
        if (!res.ok) {
            showFeedbackBanner(feedback, res.error, "error");
            return;
        }
        showFeedbackBanner(feedback, "Proposal submitted successfully!", "success");
        form.reset();
    });
}

function getTrackForUser(user) {
    for (const topic of WORKSHOP_TOPICS) {
        if (topic.id === user.academicTrack) return topic;
    }

    for (const topic of WORKSHOP_TOPICS) {
        for (const tag of topic.tags) {
            if (Array.isArray(user.interests) && user.interests.includes(tag)) {
                return topic;
            }
        }
    }

    return WORKSHOP_TOPICS[0];
}

function renderStudentProfile(user) {
    const main = document.querySelector("main");
    if (!main) return;

    main.textContent = "";
    main.appendChild(createEl("h1", "h3 fw-bold mb-3", "Student Profile"));
    main.appendChild(createEl("p", "text-muted", "Update the academic details used by workshop recommendations."));

    const card = createEl("section", "dashboard-card");
    const form = createEl("form", "d-flex flex-column gap-3");
    const feedback = createEl("div", "d-none");
    const nameInput = createEl("input", "form-control");
    const departmentInput = createEl("select", "form-select");
    const semesterInput = createEl("select", "form-select");
    const trackInput = createEl("select", "form-select");
    const skillInput = createEl("select", "form-select");
    const gpaInput = createEl("input", "form-control");

    nameInput.id = "profileName";
    nameInput.type = "text";
    nameInput.required = true;
    nameInput.value = user.name;

    departmentInput.id = "profileDepartment";
    ACADEMIC_DEPARTMENTS.forEach((department) => {
        const option = createEl("option", "", department);
        option.value = department;
        departmentInput.appendChild(option);
    });
    departmentInput.value = user.department;

    semesterInput.id = "profileSemester";
    for (let semester = 1; semester <= 8; semester += 1) {
        const option = createEl("option", "", `Semester ${semester}`);
        option.value = String(semester);
        semesterInput.appendChild(option);
    }
    semesterInput.value = String(user.semester || 1);

    trackInput.id = "profileTrack";
    WORKSHOP_TOPICS.forEach((topic) => {
        const option = createEl("option", "", topic.label);
        option.value = topic.id;
        trackInput.appendChild(option);
    });
    trackInput.value = getTrackForUser(user).id;

    skillInput.id = "profileSkillLevel";
    ["beginner", "intermediate", "advanced"].forEach((level) => {
        const option = createEl("option", "", level[0].toUpperCase() + level.slice(1));
        option.value = level;
        skillInput.appendChild(option);
    });
    skillInput.value = user.skillLevel || "beginner";

    gpaInput.id = "profileGpa";
    gpaInput.type = "number";
    gpaInput.min = "0";
    gpaInput.max = "4";
    gpaInput.step = "0.01";
    gpaInput.value = user.gpa === null || user.gpa === undefined ? "" : String(user.gpa);

    const fields = [
        ["Full name", nameInput],
        ["Department", departmentInput],
        ["Semester", semesterInput],
        ["Workshop track", trackInput],
        ["Experience level", skillInput],
        ["Cumulative GPA (optional)", gpaInput]
    ];
    fields.forEach(([labelText, input]) => {
        const group = createEl("div");
        const label = createEl("label", "form-label fw-semibold", labelText);
        label.htmlFor = input.id;
        group.append(label, input);
        form.appendChild(group);
    });

    const saveButton = createEl("button", "btn btn-primary align-self-start", "Save Profile");
    saveButton.type = "submit";
    form.append(feedback, saveButton);
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const topic = WORKSHOP_TOPICS.find((item) => item.id === trackInput.value);
        const result = updateUserProfile(user.id, {
            name: nameInput.value,
            department: departmentInput.value,
            semester: Number(semesterInput.value),
            academicTrack: topic.id,
            interests: topic.tags,
            skillLevel: skillInput.value,
            gpa: gpaInput.value
        });

        if (!result.ok) {
            showFeedbackBanner(feedback, result.error, "error");
            return;
        }

        const savedUser = result.user;
        const headerName = document.querySelector(".header-profile strong");
        const headerMeta = document.querySelector(".header-profile small");
        const headerAvatar = document.querySelector(".header-profile .avatar");
        if (headerName) headerName.textContent = savedUser.name;
        if (headerMeta) headerMeta.textContent = savedUser.department;
        if (headerAvatar) headerAvatar.textContent = savedUser.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
        const badge = document.getElementById("studentSemesterBadge");
        if (badge) badge.textContent = `Semester ${savedUser.semester}`;
        showFeedbackBanner(feedback, "Profile saved. Recommendations now use these preferences.", "success");
    });

    card.appendChild(form);
    main.appendChild(card);
}

document.addEventListener("DOMContentLoaded", () => {
    ensureSeedData();
    const user = guardProtectedPage([ROLES.STUDENT]);
    if (!user) return;

    wireUnavailableFeatures();
    const page = getPageFileName();
    renderStudentChrome(page, user);
    initDashboardChrome();

    if (page === "dashboard.html") renderStudentDashboard(user);
    else if (page === "my-clubs.html") renderStudentMyClubs(user);
    else if (page === "club-details.html") renderStudentClubDetails(user);
    else if (page === "my-events.html") renderStudentMyEvents(user);
    else if (page === "event-details.html") renderStudentEventDetails(user);
    else if (page === "recommendations.html") renderRecommendationsPage(user);
    else if (page === "calendar.html") renderStudentCalendar(user);
    else if (page === "propose-event.html") wireProposalForm();
    else if (page === "my-proposals.html") renderStudentProposals(user);
    else if (page === "announcements.html") renderStudentAnnouncements(user);
    else if (page === "profile.html") renderStudentProfile(user);

    document.addEventListener("click", (event) => {
        const joinBtn = event.target.closest("[data-action='join-club']");
        if (joinBtn) {
            const res = requestToJoinClub(joinBtn.dataset.clubId);
            if (res.ok) window.location.reload();
            else window.alert(res.error);
        }

        const leaveBtn = event.target.closest("[data-action='leave-club']");
        if (leaveBtn) {
            if (!window.confirm("Leave this club?")) return;
            const res = leaveClub(leaveBtn.dataset.clubId);
            if (res.ok) {
                window.location.reload();
            } else window.alert(res.error);
        }

        const regBtn = event.target.closest("[data-action='register-event']");
        if (regBtn) {
            const res = registerForEvent(regBtn.dataset.eventId);
            if (res.ok) window.location.reload();
            else window.alert(res.error);
        }

        const unregBtn = event.target.closest("[data-action='unregister-event']");
        if (unregBtn) {
            if (!window.confirm("Cancel your event registration?")) return;
            const res = unregisterFromEvent(unregBtn.dataset.eventId);
            if (res.ok) window.location.reload();
            else window.alert(res.error);
        }
    });
});
