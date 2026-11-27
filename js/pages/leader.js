import { ensureSeedData } from "../data/seedData.js";
import { ROLES, guardProtectedPage } from "../core/auth.js";
import { createEl, getQueryParam, getPageFileName, createActionButton } from "../core/dom.js";
import { initDashboardChrome } from "../components/sidebar.js";
import { showFeedbackBanner, wireUnavailableFeatures } from "../components/notifications.js";
import { confirmAction } from "../components/modal.js";
import { getClubs, updateClub } from "../services/clubService.js";
import { getUserById } from "../services/userService.js";
import { getMembershipRequests, reviewMembershipRequest } from "../services/membershipService.js";
import {
    getEvents,
    getEventById,
    createEvent,
    updateEvent,
    cancelEvent,
    getProposals,
    reviewProposal
} from "../services/eventService.js";
import { getAnnouncements, createAnnouncement } from "../services/announcementService.js";
import { formatDisplayDate, formatDisplayTime, getDateBoxParts } from "../utils/dateUtils.js";
import { ACADEMIC_DEPARTMENTS } from "../data/workshopTopics.js";

function createLeaderTablePage(title, description, headers) {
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

function getManagedClubs(user) {
    return getClubs().filter((club) => club.coordinatorId === user.id);
}

function getManagedClub(user) {
    const clubs = getManagedClubs(user);
    const requestedId = getQueryParam("clubId");

    if (requestedId) {
        const requestedClub = clubs.find((club) => club.id === requestedId);
        if (requestedClub) return requestedClub;
    }

    return clubs[0] || null;
}

function initLeaderClubPicker(user) {
    const main = document.querySelector("main");
    if (!main) return;

    const clubs = getManagedClubs(user);
    if (clubs.length === 0) {
        main.textContent = "";
        main.appendChild(createEl("div", "alert alert-info", "No club is assigned to your coordinator account. Contact an administrator for an assignment."));
        return;
    }

    const currentClub = getManagedClub(user);
    const clubId = currentClub.id;
    const links = document.querySelectorAll(".sidebar-nav a[href], .dashboard-header a[href]");
    links.forEach((link) => {
        const href = link.getAttribute("href");
        if (!href || href.startsWith("http") || href.startsWith("#") || href.includes("clubId=")) return;
        const separator = href.includes("?") ? "&" : "?";
        link.setAttribute("href", `${href}${separator}clubId=${encodeURIComponent(clubId)}`);
    });

    if (clubs.length < 2) return;

    const picker = createEl("div", "dashboard-card mb-3");
    const label = createEl("label", "form-label fw-semibold", "Manage club");
    const select = createEl("select", "form-select");
    select.id = "managedClubPicker";
    label.htmlFor = select.id;
    clubs.forEach((club) => {
        const option = createEl("option", "", club.name);
        option.value = club.id;
        option.selected = club.id === clubId;
        select.appendChild(option);
    });
    select.addEventListener("change", () => {
        window.location.search = `?clubId=${encodeURIComponent(select.value)}`;
    });
    picker.append(label, select);
    main.prepend(picker);
}

function renderLeaderDashboard(user) {
    const myClub = getManagedClub(user);
    const metricCards = document.querySelectorAll(".metric-card strong");
    const events = getEvents().filter((e) => e.status === "published" && (!myClub || e.clubId === myClub.id));
    const pendingReqs = getMembershipRequests(myClub ? myClub.id : undefined).filter((r) => r.status === "pending");
    const pendingProps = getProposals().filter((p) => p.status === "pending" && (!myClub || p.clubId === myClub.id));

    if (metricCards.length >= 4) {
        metricCards[0].textContent = String(myClub ? myClub.memberIds.length : 0);
        metricCards[1].textContent = String(pendingReqs.length);
        metricCards[2].textContent = String(events.length);
        metricCards[3].textContent = String(pendingProps.length);
    }

    const reqCard = document.querySelector(".dashboard-columns .dashboard-card");
    if (reqCard && myClub) {
        const heading = reqCard.querySelector(".card-heading");
        reqCard.textContent = "";
        if (heading) reqCard.appendChild(heading);

        if (pendingReqs.length === 0) {
            reqCard.appendChild(createEl("p", "text-muted mt-3 mb-0", "No pending membership requests."));
        } else {
            pendingReqs.slice(0, 4).forEach((req) => {
                const student = getUserById(req.userId);
                const row = createEl("div", "member-row");
                const name = student ? student.name : req.userId;
                const initials = name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
                const info = createEl("div");
                info.append(
                    createEl("strong", "", name),
                    createEl("p", "", student ? `${student.department} • Sem ${student.semester}` : req.note)
                );
                const btns = createEl("div", "d-flex gap-2");
                btns.append(
                    createActionButton({ label: "Approve", action: "approve-request", dataset: { requestId: req.id }, className: "btn btn-sm btn-primary" }),
                    createActionButton({ label: "Reject", action: "reject-request", dataset: { requestId: req.id }, className: "btn btn-sm btn-secondary" })
                );
                row.append(createEl("div", "avatar", initials), info, btns);
                reqCard.appendChild(row);
            });
        }
    }
}

function renderLeaderMyClub(user) {
    const myClub = getManagedClub(user);
    const main = document.querySelector("main");
    if (!main || !myClub) return;

    main.textContent = "";
    const card = createEl("section", "dashboard-card");
    card.append(
        createEl("h1", "h4 fw-bold mb-1", `Manage ${myClub.name}`),
        createEl("p", "text-muted small mb-3", `Club ID: ${myClub.id} • Status: ${myClub.status}`)
    );

    const form = createEl("form", "d-flex flex-column gap-3");
    const feedback = createEl("div", "d-none");

    const nameGroup = createEl("div");
    nameGroup.appendChild(createEl("label", "form-label fw-semibold", "Club Name"));
    const nameInput = createEl("input", "form-control");
    nameInput.type = "text";
    nameInput.value = myClub.name;
    nameGroup.appendChild(nameInput);

    const catGroup = createEl("div");
    catGroup.appendChild(createEl("label", "form-label fw-semibold", "Category"));
    const catInput = createEl("input", "form-control");
    catInput.type = "text";
    catInput.value = myClub.category;
    catGroup.appendChild(catInput);

    const descGroup = createEl("div");
    descGroup.appendChild(createEl("label", "form-label fw-semibold", "Description"));
    const descInput = createEl("textarea", "form-control");
    descInput.rows = 3;
    descInput.value = myClub.description;
    descGroup.appendChild(descInput);

    const submitBtn = createEl("button", "btn btn-primary align-self-start", "Save Club Changes");
    submitBtn.type = "submit";

    form.append(feedback, nameGroup, catGroup, descGroup, submitBtn);
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const res = updateClub(myClub.id, {
            name: nameInput.value,
            category: catInput.value,
            description: descInput.value
        });
        if (!res.ok) {
            showFeedbackBanner(feedback, res.error, "error");
            return;
        }
        showFeedbackBanner(feedback, "Club details updated successfully.", "success");
    });

    card.appendChild(form);
    main.appendChild(card);
}

function renderLeaderMembers(user) {
    const myClub = getManagedClub(user);
    const tbody = createLeaderTablePage(
        myClub ? `${myClub.name} Members` : "Club Members",
        "Approved members assigned to the selected club.",
        ["Name", "Email", "Department", "Role"]
    );
    if (!tbody || !myClub) return;

    tbody.textContent = "";
    if (myClub.memberIds.length === 0) {
        const tr = createEl("tr");
        const td = createEl("td", "text-muted text-center py-4", "No approved members in this club yet.");
        td.colSpan = 4;
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
    }

    myClub.memberIds.forEach((memberId) => {
        const member = getUserById(memberId);
        const tr = createEl("tr");
        tr.append(
            createEl("td", "fw-semibold", member ? member.name : memberId),
            createEl("td", "", member ? member.email : "Unknown"),
            createEl("td", "", member ? member.department : "-"),
            createEl("td", "", memberId === myClub.coordinatorId ? "Coordinator" : "Member")
        );
        tbody.appendChild(tr);
    });
}

function renderLeaderMemberRequests(user) {
    const myClub = getManagedClub(user);
    const main = document.querySelector("main");
    if (!main || !myClub) return;

    let box = document.getElementById("leaderRequestsDynamic");
    if (!box) {
        box = createEl("section", "dashboard-card");
        box.id = "leaderRequestsDynamic";
        main.textContent = "";
        main.appendChild(box);
    }

    const draw = () => {
        const pending = getMembershipRequests(myClub.id).filter((r) => r.status === "pending");
        box.textContent = "";
        box.appendChild(createEl("h1", "h4 fw-bold mb-3", `Pending Membership Requests (${pending.length})`));

        if (pending.length === 0) {
            box.appendChild(createEl("p", "text-muted mb-0", "All membership requests have been reviewed."));
            return;
        }

        pending.forEach((req) => {
            const student = getUserById(req.userId);
            const row = createEl("div", "member-row");
            const info = createEl("div", "flex-grow-1");
            info.append(
                createEl("strong", "", student ? student.name : req.userId),
                createEl("p", "small text-muted mb-0", student ? `${student.department} • Sem ${student.semester}` : ""),
                createEl("p", "small mb-0", req.note || "No application note provided.")
            );
            const btns = createEl("div", "d-flex gap-2");
            btns.append(
                createActionButton({ label: "Approve", action: "approve-request", dataset: { requestId: req.id }, className: "btn btn-sm btn-primary" }),
                createActionButton({ label: "Reject", action: "reject-request", dataset: { requestId: req.id }, className: "btn btn-sm btn-outline-danger" })
            );
            row.append(info, btns);
            box.appendChild(row);
        });
    };

    draw();
}

function renderLeaderEvents(user) {
    const myClub = getManagedClub(user);
    const main = document.querySelector("main");
    if (!main || !myClub) return;

    let box = document.getElementById("leaderEventsDynamic");
    if (!box) {
        box = createEl("section", "dashboard-card");
        box.id = "leaderEventsDynamic";
        main.textContent = "";
        main.appendChild(box);
    }

    const draw = () => {
        const events = getEvents().filter((e) => e.clubId === myClub.id);
        box.textContent = "";

        const header = createEl("div", "d-flex justify-content-between align-items-center mb-3");
        header.appendChild(createEl("h1", "h4 fw-bold mb-0", `${myClub.name} Events (${events.length})`));
        const createLink = createEl("a", "btn btn-sm btn-primary", "Create Event");
        createLink.href = `event-form.html?clubId=${encodeURIComponent(myClub.id)}`;
        header.appendChild(createLink);
        box.appendChild(header);

        if (events.length === 0) {
            box.appendChild(createEl("p", "text-muted mb-0", "No events created for this club yet."));
            return;
        }

        events.forEach((ev) => {
            const row = createEl("div", "list-row");
            const info = createEl("div", "flex-grow-1");
            info.append(
                createEl("h3", "h6 fw-bold mb-1", ev.title),
                createEl("p", "small text-muted mb-0", `${formatDisplayDate(ev.startAt)} • ${ev.venue} • ${ev.registeredUserIds.length}/${ev.capacity} registered (${ev.status})`)
            );
            const actions = createEl("div", "d-flex gap-2");
            const editLink = createEl("a", "btn btn-sm btn-outline-primary", "Edit");
            editLink.href = `event-form.html?id=${encodeURIComponent(ev.id)}&clubId=${encodeURIComponent(myClub.id)}`;
            const cancelBtn = createActionButton({
                label: ev.status === "cancelled" ? "Cancelled" : "Cancel",
                action: "cancel-event",
                dataset: { eventId: ev.id },
                className: "btn btn-sm btn-outline-danger",
                disabled: ev.status === "cancelled"
            });
            actions.append(editLink, cancelBtn);
            row.append(info, actions);
            box.appendChild(row);
        });
    };

    draw();
}

function wireEventForm(user) {
    const form = document.querySelector("form");
    if (!form) return;

    const editId = getQueryParam("id");
    const existingEvent = editId ? getEventById(editId) : null;
    const titleInput = form.querySelector("#eventTitle");
    const categoryInput = form.querySelector("#eventType");
    const venueInput = form.querySelector("#venue");
    const dateInput = form.querySelector("#eventDate");
    const timeInput = form.querySelector("#startTime");
    const capInput = form.querySelector("#capacity");
    const descInput = form.querySelector("#eventDescription");
    const targetDepartmentsInput = form.querySelector("#targetDepartments");
    const minSemesterInput = form.querySelector("#minSemester");
    const maxSemesterInput = form.querySelector("#maxSemester");
    const myClub = getManagedClub(user);

    if (targetDepartmentsInput) {
        ACADEMIC_DEPARTMENTS.forEach((department) => {
            const option = createEl("option", "", department);
            option.value = department;
            targetDepartmentsInput.appendChild(option);
        });
    }
    [minSemesterInput, maxSemesterInput].forEach((select) => {
        if (!select) return;
        for (let semester = 1; semester <= 8; semester += 1) {
            const option = createEl("option", "", `Semester ${semester}`);
            option.value = String(semester);
            select.appendChild(option);
        }
    });

    if (existingEvent) {
        let ownsEventClub = false;
        getManagedClubs(user).forEach((club) => {
            if (club.id === existingEvent.clubId) ownsEventClub = true;
        });
        if (!ownsEventClub) {
            document.querySelector("main")?.appendChild(createEl("div", "alert alert-danger", "You cannot edit an event outside your assigned clubs."));
            return;
        }
    }

    if (!existingEvent && (!myClub || myClub.id !== getQueryParam("clubId") && getQueryParam("clubId"))) {
        document.querySelector("main")?.appendChild(createEl("div", "alert alert-danger", "Choose one of your assigned clubs before creating an event."));
        return;
    }

    if (existingEvent) {
        if (titleInput) titleInput.value = existingEvent.title;
        if (categoryInput) categoryInput.value = existingEvent.category;
        if (venueInput) venueInput.value = existingEvent.venue;
        if (dateInput) dateInput.value = existingEvent.startAt.slice(0, 10);
        if (timeInput) timeInput.value = existingEvent.startAt.slice(11, 16);
        if (capInput) capInput.value = String(existingEvent.capacity);
        if (descInput) descInput.value = existingEvent.description;
        if (minSemesterInput) minSemesterInput.value = String(existingEvent.minSemester || 1);
        if (maxSemesterInput) maxSemesterInput.value = String(existingEvent.maxSemester || 8);
    }

    if (targetDepartmentsInput && existingEvent && Array.isArray(existingEvent.targetDepartments)) {
        for (const option of targetDepartmentsInput.options) {
            option.selected = existingEvent.targetDepartments.includes(option.value);
        }
    }

    const heading = document.querySelector("#event-form-heading");
    if (heading) heading.textContent = existingEvent ? "Edit Event" : "Event Details";
    const submitButton = form.querySelector("button[type='submit']");
    if (submitButton) submitButton.textContent = existingEvent ? "Save Event Changes" : "Publish Event";

    const feedback = createEl("div", "d-none");
    form.prepend(feedback);

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const selectedDepartments = [];
        if (targetDepartmentsInput) {
            for (const option of targetDepartmentsInput.options) {
                if (option.selected) selectedDepartments.push(option.value);
            }
        }

        const payload = {
            clubId: existingEvent ? existingEvent.clubId : myClub.id,
            title: titleInput?.value || "",
            category: categoryInput?.value || "Workshop",
            venue: venueInput?.value || "",
            startAt: dateInput?.value && timeInput?.value
                ? `${dateInput.value}T${timeInput.value}`
                : "",
            capacity: capInput?.value || 50,
            description: descInput?.value || "",
            targetDepartments: selectedDepartments,
            minSemester: minSemesterInput?.value || 1,
            maxSemester: maxSemesterInput?.value || 8
        };

        const res = existingEvent
            ? updateEvent(existingEvent.id, payload)
            : createEvent(payload);

        if (!res.ok) {
            showFeedbackBanner(feedback, res.error, "error");
            return;
        }

        showFeedbackBanner(
            feedback,
            existingEvent ? "Event updated successfully." : "Event published successfully.",
            "success"
        );
        const clubId = existingEvent ? existingEvent.clubId : myClub.id;
        window.location.href = `manage-events.html?clubId=${encodeURIComponent(clubId)}`;
    });
}

function renderLeaderProposals(user) {
    const myClub = getManagedClub(user);
    const tbody = createLeaderTablePage(
        myClub ? `${myClub.name} Proposals` : "Club Proposals",
        "Review event proposals submitted for the selected club.",
        ["Proposal", "Proposed date", "Status", "Action"]
    );
    if (!tbody) return;

    const draw = () => {
        const proposals = getProposals().filter((p) => !myClub || p.clubId === myClub.id);
        tbody.textContent = "";

        if (proposals.length === 0) {
            const tr = createEl("tr");
            const td = createEl("td", "text-muted text-center py-4", "No proposals submitted for your club.");
            td.colSpan = 4;
            tr.appendChild(td);
            tbody.appendChild(tr);
            return;
        }

        proposals.forEach((p) => {
            const tr = createEl("tr");
            const badgeCls = p.status === "approved" ? "badge-success" : p.status === "rejected" ? "badge-neutral" : "badge-warning";
            const statusTd = createEl("td");
            statusTd.appendChild(createEl("span", `badge ${badgeCls}`, p.status));

            const actionTd = createEl("td", "d-flex gap-2");
            if (p.status === "pending") {
                actionTd.append(
                    createActionButton({ label: "Approve", action: "approve-proposal", dataset: { proposalId: p.id }, className: "btn btn-sm btn-primary" }),
                    createActionButton({ label: "Reject", action: "reject-proposal", dataset: { proposalId: p.id }, className: "btn btn-sm btn-outline-danger" })
                );
            } else {
                actionTd.appendChild(createEl("span", "small text-muted", "Reviewed"));
            }

            tr.append(
                createEl("td", "fw-semibold", p.title),
                createEl("td", "", formatDisplayDate(p.proposedDate)),
                statusTd,
                actionTd
            );
            tbody.appendChild(tr);
        });
    };

    draw();
}

function renderLeaderCalendar(user) {
    const myClub = getManagedClub(user);
    const main = document.querySelector("main");
    if (!main) return;

    main.textContent = "";
    const box = createEl("section", "dashboard-card");
    box.id = "leaderCalendarDynamic";
    main.appendChild(box);

    const events = getEvents().filter((e) => !myClub || e.clubId === myClub.id);
    box.textContent = "";
    box.appendChild(createEl("h2", "h5 fw-bold mb-3", "Club Schedule"));

    events.forEach((ev) => {
        const parts = getDateBoxParts(ev.startAt);
        const row = createEl("div", "list-row");
        const dateBox = createEl("div", "date-box");
        dateBox.append(createEl("strong", "", parts.day), createEl("span", "", parts.month));
        const info = createEl("div", "flex-grow-1");
        info.append(
            createEl("h3", "h6 fw-bold mb-0", `${ev.title} (${ev.status})`),
            createEl("p", "small text-muted mb-0", `${formatDisplayTime(ev.startAt)} • ${ev.venue}`)
        );
        row.append(dateBox, info);
        box.appendChild(row);
    });
}

function wireAnnouncementForm(user) {
    const myClub = getManagedClub(user);
    const main = document.querySelector("main");
    if (!main) return;
    main.textContent = "";
    main.append(
        createEl("h1", "h4 fw-bold mb-0", "Club Announcements"),
        createEl("p", "text-muted mb-0", myClub ? `Post an announcement for ${myClub.name}.` : "Choose an assigned club to post an announcement.")
    );
    const formCard = createEl("section", "dashboard-card");
    const form = createEl("form", "d-flex flex-column gap-3");
    const titleInput = createEl("input", "form-control");
    titleInput.id = "announcementTitle";
    titleInput.type = "text";
    titleInput.required = true;
    const bodyInput = createEl("textarea", "form-control");
    bodyInput.id = "announcementBody";
    bodyInput.rows = 4;
    bodyInput.required = true;
    [["Title", titleInput], ["Message", bodyInput]].forEach(([labelText, input]) => {
        const group = createEl("div");
        const label = createEl("label", "form-label fw-semibold", labelText);
        label.htmlFor = input.id;
        group.append(label, input);
        form.appendChild(group);
    });
    const feedback = createEl("div", "d-none");
    const submit = createEl("button", "btn btn-primary align-self-start", "Publish Announcement");
    submit.type = "submit";
    form.append(feedback, submit);
    formCard.appendChild(form);
    main.appendChild(formCard);
    const listBox = createEl("section", "dashboard-card");
    main.appendChild(listBox);

    const drawList = () => {
        const items = getAnnouncements(false).filter((a) => !myClub || a.clubId === myClub.id || a.scope === "campus");
        listBox.textContent = "";
        listBox.appendChild(createEl("h2", "h6 fw-bold mb-3", `Announcements (${items.length})`));
        items.forEach((a) => {
            const row = createEl("div", "list-row");
            const info = createEl("div");
            info.append(createEl("strong", "", a.title), createEl("p", "small text-muted mb-0", a.body));
            row.appendChild(info);
            listBox.appendChild(row);
        });
    };

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const res = createAnnouncement({
            clubId: myClub ? myClub.id : "",
            title: titleInput.value,
            body: bodyInput.value
        });
        if (!res.ok) {
            showFeedbackBanner(feedback, res.error, "error");
            return;
        }
        showFeedbackBanner(feedback, "Announcement posted.", "success");
        form.reset();
        drawList();
    });

    drawList();
}

document.addEventListener("DOMContentLoaded", () => {
    ensureSeedData();
    const user = guardProtectedPage([ROLES.COORDINATOR]);
    if (!user) return;

    wireUnavailableFeatures();
    initDashboardChrome();
    const page = getPageFileName();

    if (page === "dashboard.html") renderLeaderDashboard(user);
    else if (page === "my-club.html") renderLeaderMyClub(user);
    else if (page === "members.html") renderLeaderMembers(user);
    else if (page === "member-requests.html") renderLeaderMemberRequests(user);
    else if (page === "manage-events.html") renderLeaderEvents(user);
    else if (page === "event-form.html") wireEventForm(user);
    else if (page === "proposals.html") renderLeaderProposals(user);
    else if (page === "calendar.html") renderLeaderCalendar(user);
    else if (page === "announcements.html") wireAnnouncementForm(user);

    initLeaderClubPicker(user);

    document.addEventListener("click", (event) => {
        const approveReq = event.target.closest("[data-action='approve-request']");
        if (approveReq) {
            const res = reviewMembershipRequest(approveReq.dataset.requestId, "approved");
            if (res.ok) window.location.reload();
        }

        const rejectReq = event.target.closest("[data-action='reject-request']");
        if (rejectReq) {
            const res = reviewMembershipRequest(rejectReq.dataset.requestId, "rejected");
            if (res.ok) window.location.reload();
        }

        const approveProp = event.target.closest("[data-action='approve-proposal']");
        if (approveProp) {
            const res = reviewProposal(approveProp.dataset.proposalId, "approved");
            if (res.ok) window.location.reload();
        }

        const rejectProp = event.target.closest("[data-action='reject-proposal']");
        if (rejectProp) {
            const res = reviewProposal(rejectProp.dataset.proposalId, "rejected");
            if (res.ok) window.location.reload();
        }

        const cancelBtn = event.target.closest("[data-action='cancel-event']");
        if (cancelBtn && confirmAction("Are you sure you want to cancel this event?")) {
            const res = cancelEvent(cancelBtn.dataset.eventId);
            if (res.ok) window.location.reload();
        }
    });
});
