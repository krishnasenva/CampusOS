import { ensureSeedData, resetSeedData } from "../data/seedData.js";
import { ROLES, guardProtectedPage } from "../core/auth.js";
import { createEl, getQueryParam, getPageFileName, createActionButton } from "../core/dom.js";
import { initDashboardChrome } from "../components/sidebar.js";
import { showFeedbackBanner, wireUnavailableFeatures } from "../components/notifications.js";
import { confirmAction } from "../components/modal.js";
import { getClubs, createClub, updateClub, assignClubCoordinator } from "../services/clubService.js";
import { getUsers, getUserById, updateUserRole, toggleUserStatus } from "../services/userService.js";
import { getEvents, getProposals, cancelEvent, reviewProposal } from "../services/eventService.js";
import { getAnnouncements, createAnnouncement, deleteAnnouncement } from "../services/announcementService.js";
import { formatDisplayDate, formatDisplayTime, getDateBoxParts } from "../utils/dateUtils.js";
import { ACADEMIC_DEPARTMENTS } from "../data/workshopTopics.js";

function createAdminTablePage(title, description, headers) {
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

function renderAdminDashboard() {
    const metricCards = document.querySelectorAll(".metric-card strong");
    const clubs = getClubs().filter((c) => c.status === "active");
    const users = getUsers();
    const pendingProposals = getProposals().filter((p) => p.status === "pending");
    const publishedEvents = getEvents().filter((e) => e.status === "published");

    if (metricCards.length >= 4) {
        metricCards[0].textContent = String(clubs.length);
        metricCards[1].textContent = String(users.length);
        metricCards[2].textContent = String(pendingProposals.length);
        metricCards[3].textContent = String(publishedEvents.length);
    }

    const reqCard = document.querySelector(".dashboard-columns .dashboard-card");
    if (reqCard) {
        const heading = reqCard.querySelector(".card-heading");
        reqCard.textContent = "";
        if (heading) reqCard.appendChild(heading);

        if (pendingProposals.length === 0) {
            reqCard.appendChild(createEl("p", "text-muted mt-3 mb-0", "No pending proposals awaiting review."));
        } else {
            pendingProposals.forEach((p) => {
                const club = clubs.find((c) => c.id === p.clubId);
                const row = createEl("div", "member-row");
                const info = createEl("div", "flex-grow-1");
                info.append(
                    createEl("strong", "", p.title),
                    createEl("p", "", `${club ? club.name : p.clubId} • ${formatDisplayDate(p.proposedDate)}`)
                );
                const btns = createEl("div", "d-flex gap-2");
                btns.append(
                    createActionButton({ label: "Approve", action: "approve-proposal", dataset: { proposalId: p.id }, className: "btn btn-sm btn-primary" }),
                    createActionButton({ label: "Reject", action: "reject-proposal", dataset: { proposalId: p.id }, className: "btn btn-sm btn-outline-danger" })
                );
                row.append(info, btns);
                reqCard.appendChild(row);
            });
        }
    }
}

function renderManageClubs() {
    const tbody = createAdminTablePage(
        "Manage Clubs",
        "Review active clubs and update their availability.",
        ["Club", "Category", "Coordinator", "Members", "Status", "Action"]
    );
    if (!tbody) return;

    const draw = () => {
        const clubs = getClubs();
        tbody.textContent = "";
        clubs.forEach((club) => {
            const coord = club.coordinatorId ? getUserById(club.coordinatorId) : null;
            const tr = createEl("tr");
            const statusTd = createEl("td");
            statusTd.appendChild(
                createEl("span", `badge ${club.status === "active" ? "badge-success" : "badge-neutral"}`, club.status)
            );
            const actionTd = createEl("td");
            actionTd.appendChild(
                createActionButton({
                    label: club.status === "active" ? "Archive" : "Activate",
                    action: "toggle-club-status",
                    dataset: { clubId: club.id },
                    className: "btn btn-sm btn-outline-secondary"
                })
            );
            tr.append(
                createEl("td", "fw-semibold", club.name),
                createEl("td", "", club.category),
                createEl("td", "", coord ? coord.name : "Unassigned"),
                createEl("td", "", String(club.memberIds.length)),
                statusTd,
                actionTd
            );
            tbody.appendChild(tr);
        });
    };

    draw();
}

function wireClubForm() {
    const main = document.querySelector("main");
    if (!main) return;
    main.textContent = "";

    const card = createEl("section", "dashboard-card");
    card.append(
        createEl("h1", "h4 fw-bold", "Create a Club"),
        createEl("p", "text-muted", "Add a club to the CampusOS demo directory.")
    );
    const form = createEl("form", "d-flex flex-column gap-3");
    const feedback = createEl("div", "d-none");
    const name = createEl("input", "form-control");
    name.id = "clubName";
    name.type = "text";
    name.required = true;
    const category = createEl("select", "form-select");
    category.id = "clubCategory";
    ["Technical", "Security", "Hardware", "Arts", "Cultural", "Sports"].forEach((value) => {
        const option = createEl("option", "", value);
        option.value = value;
        category.appendChild(option);
    });
    const department = createEl("select", "form-select");
    department.id = "clubDepartment";
    [["", "Choose a department"], ["General Campus", "General Campus"]]
        .concat(ACADEMIC_DEPARTMENTS.map((value) => [value, value]))
        .forEach(([value, label]) => {
            const option = createEl("option", "", label);
            option.value = value;
            department.appendChild(option);
        });
    const description = createEl("textarea", "form-control");
    description.id = "clubDescription";
    description.rows = 4;
    description.required = true;
    [["Club name", name], ["Category", category], ["Department", department], ["Description", description]]
        .forEach(([labelText, control]) => {
            const group = createEl("div");
            const label = createEl("label", "form-label fw-semibold", labelText);
            label.htmlFor = control.id;
            group.append(label, control);
            form.appendChild(group);
        });
    const submit = createEl("button", "btn btn-primary align-self-start", "Create Club");
    submit.type = "submit";
    form.append(feedback, submit);
    card.appendChild(form);
    main.appendChild(card);

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const result = createClub({
            name: name.value,
            category: category.value,
            department: department.value,
            description: description.value
        });
        if (!result.ok) {
            showFeedbackBanner(feedback, result.error, "error");
            return;
        }
        window.location.href = "manage-clubs.html";
    });
}

function renderAssignLeader() {
    const main = document.querySelector("main");
    if (!main) return;
    main.textContent = "";
    const box = createEl("section", "dashboard-card");
    box.id = "assignLeaderDynamic";
    main.appendChild(box);

    const clubs = getClubs();
    const users = getUsers().filter((u) => u.role === ROLES.COORDINATOR || u.role === ROLES.STUDENT);

    box.textContent = "";
    box.appendChild(createEl("h2", "h5 fw-bold mb-3", "Assign Club Coordinator"));

    const form = createEl("form", "row g-3 align-items-end");
    const feedback = createEl("div", "d-none");

    const clubCol = createEl("div", "col-md-5");
    clubCol.appendChild(createEl("label", "form-label fw-semibold", "Select Club"));
    const clubSelect = createEl("select", "form-select");
    clubs.forEach((c) => {
        const opt = createEl("option", "", c.name);
        opt.value = c.id;
        clubSelect.appendChild(opt);
    });
    clubCol.appendChild(clubSelect);

    const userCol = createEl("div", "col-md-5");
    userCol.appendChild(createEl("label", "form-label fw-semibold", "Select Coordinator / Student"));
    const userSelect = createEl("select", "form-select");
    users.forEach((u) => {
        const opt = createEl("option", "", `${u.name} (${u.role})`);
        opt.value = u.id;
        userSelect.appendChild(opt);
    });
    userCol.appendChild(userSelect);

    const btnCol = createEl("div", "col-md-2");
    const btn = createEl("button", "btn btn-primary w-100", "Assign");
    btn.type = "submit";
    btnCol.appendChild(btn);

    form.append(clubCol, userCol, btnCol);
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const userId = userSelect.value;
        const targetUser = getUserById(userId);
        const previousRole = targetUser ? targetUser.role : "";
        if (targetUser && targetUser.role === ROLES.STUDENT) updateUserRole(userId, ROLES.COORDINATOR);
        const res = assignClubCoordinator(clubSelect.value, userId);
        if (!res.ok) {
            if (targetUser && previousRole === ROLES.STUDENT) updateUserRole(userId, previousRole);
            showFeedbackBanner(feedback, res.error, "error");
            return;
        }
        window.location.reload();
    });

    box.append(feedback, form);
}

function renderManageUsers(currentUser) {
    const tbody = createAdminTablePage(
        "Manage Users",
        "View registered CampusOS demo accounts and update account status.",
        ["Name", "Email", "Role", "Department", "Status", "Action"]
    );
    if (!tbody) return;

    const draw = () => {
        const users = getUsers();
        tbody.textContent = "";
        users.forEach((u) => {
            const tr = createEl("tr");
            const nameTd = createEl("td");
            const link = createEl("a", "fw-semibold text-decoration-none", u.name);
            link.href = `user-details.html?id=${encodeURIComponent(u.id)}`;
            nameTd.appendChild(link);

            const statusTd = createEl("td");
            statusTd.appendChild(
                createEl("span", `badge ${u.status === "suspended" ? "badge-warning" : "badge-success"}`, u.status)
            );

            const actionTd = createEl("td");
            actionTd.appendChild(
                createActionButton({
                    label: u.status === "suspended" ? "Activate" : "Suspend",
                    action: "toggle-user-status",
                    dataset: { userId: u.id },
                    className: "btn btn-sm btn-outline-danger",
                    disabled: u.id === currentUser.id
                })
            );

            tr.append(
                nameTd,
                createEl("td", "", u.email),
                createEl("td", "", u.role),
                createEl("td", "", u.department),
                statusTd,
                actionTd
            );
            tbody.appendChild(tr);
        });
    };

    draw();
}

function renderUserDetails(currentUser) {
    const userId = getQueryParam("id") || getUsers()[0]?.id;
    const target = getUserById(userId);
    const main = document.querySelector("main");
    if (!main) return;

    main.textContent = "";
    if (!target) {
        main.appendChild(createEl("div", "alert alert-warning", "User not found."));
        return;
    }

    const card = createEl("section", "dashboard-card");
    card.append(
        createEl("h1", "h4 fw-bold mb-1", target.name),
        createEl("p", "text-muted", `${target.email} • ${target.department} • Role: ${target.role} • Status: ${target.status}`)
    );

    const feedback = createEl("div", "d-none");
    const controls = createEl("div", "d-flex gap-2 mt-3");
    const roleSelect = createEl("select", "form-select w-auto");
    [ROLES.STUDENT, ROLES.COORDINATOR, ROLES.ADMIN].forEach((r) => {
        const opt = createEl("option", "", r);
        opt.value = r;
        if (r === target.role) opt.selected = true;
        roleSelect.appendChild(opt);
    });

    const saveBtn = createEl("button", "btn btn-primary btn-sm", "Update Role");
    saveBtn.type = "button";
    saveBtn.disabled = target.id === currentUser.id;
    saveBtn.addEventListener("click", () => {
        const res = updateUserRole(target.id, roleSelect.value);
        if (!res.ok) showFeedbackBanner(feedback, res.error, "error");
        else showFeedbackBanner(feedback, `Role updated to ${res.user.role}.`, "success");
    });

    controls.append(roleSelect, saveBtn);
    card.append(controls, feedback);
    main.appendChild(card);
}

function renderManageEvents() {
    const tbody = createAdminTablePage(
        "Manage Events",
        "Review published and cancelled club events and their registrations.",
        ["Event", "Club", "Date", "Registrations", "Status", "Action"]
    );
    if (!tbody) return;

    const draw = () => {
        const events = getEvents();
        tbody.textContent = "";
        events.forEach((ev) => {
            const club = getClubs().find((c) => c.id === ev.clubId);
            const tr = createEl("tr");
            const statusTd = createEl("td");
            statusTd.appendChild(
                createEl("span", `badge ${ev.status === "published" ? "badge-success" : "badge-neutral"}`, ev.status)
            );
            const actionTd = createEl("td");
            actionTd.appendChild(
                createActionButton({
                    label: ev.status === "cancelled" ? "Cancelled" : "Cancel",
                    action: "cancel-event",
                    dataset: { eventId: ev.id },
                    className: "btn btn-sm btn-outline-danger",
                    disabled: ev.status === "cancelled"
                })
            );
            tr.append(
                createEl("td", "fw-semibold", ev.title),
                createEl("td", "", club ? club.name : ev.clubId),
                createEl("td", "", formatDisplayDate(ev.startAt)),
                createEl("td", "", `${ev.registeredUserIds.length}/${ev.capacity}`),
                statusTd,
                actionTd
            );
            tbody.appendChild(tr);
        });
    };

    draw();
}

function renderAdminCalendar() {
    const main = document.querySelector("main");
    if (!main) return;

    main.textContent = "";
    const box = createEl("section", "dashboard-card");
    box.id = "adminCalendarDynamic";
    main.appendChild(box);

    const events = getEvents();
    box.textContent = "";
    box.appendChild(createEl("h2", "h5 fw-bold mb-3", "System-Wide Event Schedule"));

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

function wireAdminAnnouncements() {
    const main = document.querySelector("main");
    if (!main) return;
    main.textContent = "";

    main.append(
        createEl("h1", "h4 fw-bold mb-0", "Campus Announcements"),
        createEl("p", "text-muted mb-0", "Publish an announcement for students and coordinators.")
    );
    const formCard = createEl("section", "dashboard-card");
    const form = createEl("form", "d-flex flex-column gap-3");
    const titleInput = createEl("input", "form-control");
    titleInput.type = "text";
    titleInput.required = true;
    const bodyInput = createEl("textarea", "form-control");
    bodyInput.rows = 4;
    bodyInput.required = true;
    [["Title", titleInput], ["Message", bodyInput]].forEach(([labelText, input]) => {
        const group = createEl("div");
        const label = createEl("label", "form-label fw-semibold", labelText);
        label.htmlFor = input.id = `announcement-${labelText.toLowerCase()}`;
        group.append(label, input);
        form.appendChild(group);
    });
    const feedback = createEl("div", "d-none");
    const submit = createEl("button", "btn btn-primary align-self-start", "Publish Announcement");
    submit.type = "submit";
    form.append(feedback, submit);
    formCard.appendChild(form);
    main.appendChild(formCard);

    const listBox = createEl("section", "dashboard-card mt-4");
    main.appendChild(listBox);

    const draw = () => {
        const list = getAnnouncements(false);
        listBox.textContent = "";
        listBox.appendChild(createEl("h2", "h6 fw-bold mb-3", `All Announcements (${list.length})`));
        list.forEach((a) => {
            const row = createEl("div", "list-row");
            const info = createEl("div");
            info.append(createEl("strong", "", a.title), createEl("p", "small text-muted mb-0", a.body));
            const delBtn = createActionButton({
                label: "Delete",
                action: "delete-announcement",
                dataset: { announcementId: a.id },
                className: "btn btn-sm btn-outline-danger"
            });
            row.append(info, delBtn);
            listBox.appendChild(row);
        });
    };

    draw();

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const res = createAnnouncement({ title: titleInput.value, body: bodyInput.value, clubId: null });
        if (!res.ok) {
            showFeedbackBanner(feedback, res.error, "error");
            return;
        }
        showFeedbackBanner(feedback, "Campus-wide announcement published.", "success");
        form.reset();
        draw();
    });
}

function renderAdminReports() {
    const main = document.querySelector("main");
    if (!main) return;

    main.textContent = "";

    const clubs = getClubs().filter((c) => c.status === "active");
    const users = getUsers();
    const events = getEvents().filter((e) => e.status === "published");
    let totalRegistrations = 0;
    events.forEach((event) => {
        if (Array.isArray(event.registeredUserIds)) totalRegistrations += event.registeredUserIds.length;
    });
    const pendingProposals = getProposals().filter((p) => p.status === "pending");

    const box = createEl("section", "dashboard-card mt-4");
    box.append(
        createEl("h1", "h4 fw-bold mb-3", "Live System Summary"),
        createEl("p", "text-muted", "Counts are calculated from CampusOS records stored in this browser."),
        createEl("p", "mb-1", `Active Chartered Clubs: ${clubs.length}`),
        createEl("p", "mb-1", `Registered Users: ${users.length}`),
        createEl("p", "mb-1", `Published Events: ${events.length}`),
        createEl("p", "mb-1", `Total Active Event Registrations: ${totalRegistrations}`),
        createEl("p", "mb-0", `Pending Proposals: ${pendingProposals.length}`)
    );
    main.appendChild(box);
}

function wireAdminSettings() {
    const main = document.querySelector("main");
    if (!main) return;

    main.textContent = "";

    const card = createEl("section", "dashboard-card");
    card.append(
        createEl("h2", "h5 fw-bold text-danger mb-2", "Demo Data Management"),
        createEl("p", "small text-muted mb-3", "Restore all CampusOS localStorage collections (users, clubs, events, proposals, announcements) to initial seed data."),
        createActionButton({
            label: "Reset Demo Data",
            action: "reset-demo-data",
            className: "btn btn-danger"
        })
    );
    main.appendChild(card);
}

document.addEventListener("DOMContentLoaded", () => {
    ensureSeedData();
    const user = guardProtectedPage([ROLES.ADMIN]);
    if (!user) return;

    wireUnavailableFeatures();
    initDashboardChrome();
    const page = getPageFileName();

    if (page === "dashboard.html") renderAdminDashboard();
    else if (page === "manage-clubs.html") renderManageClubs();
    else if (page === "club-form.html") wireClubForm();
    else if (page === "assign-leader.html") renderAssignLeader();
    else if (page === "manage-users.html") renderManageUsers(user);
    else if (page === "user-details.html") renderUserDetails(user);
    else if (page === "manage-events.html") renderManageEvents();
    else if (page === "calendar.html") renderAdminCalendar();
    else if (page === "announcements.html") wireAdminAnnouncements();
    else if (page === "reports.html") renderAdminReports();
    else if (page === "settings.html") wireAdminSettings();

    document.addEventListener("click", (event) => {
        const resetBtn = event.target.closest("[data-action='reset-demo-data']");
        if (resetBtn && confirmAction("Reset all CampusOS demo data in localStorage to defaults?")) {
            if (resetSeedData()) window.location.reload();
            else window.alert("Could not reset all CampusOS demo data.");
        }

        const statusBtn = event.target.closest("[data-action='toggle-user-status']");
        if (statusBtn) {
            const res = toggleUserStatus(statusBtn.dataset.userId);
            if (res.ok) window.location.reload();
        }

        const clubStatusBtn = event.target.closest("[data-action='toggle-club-status']");
        if (clubStatusBtn) {
            const club = getClubs().find((c) => c.id === clubStatusBtn.dataset.clubId);
            if (club) {
                const nextStatus = club.status === "active" ? "inactive" : "active";
                const res = updateClub(club.id, { status: nextStatus });
                if (res.ok) window.location.reload();
            }
        }

        const cancelBtn = event.target.closest("[data-action='cancel-event']");
        if (cancelBtn && confirmAction("Cancel this campus event?")) {
            const res = cancelEvent(cancelBtn.dataset.eventId);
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

        const delAnn = event.target.closest("[data-action='delete-announcement']");
        if (delAnn && confirmAction("Delete this announcement?")) {
            const res = deleteAnnouncement(delAnn.dataset.announcementId);
            if (res.ok) window.location.reload();
        }
    });
});
