import { ensureSeedData } from "../data/seedData.js";
import { getCurrentUser } from "../core/auth.js";
import { createEl, getQueryParam, getPageFileName, createActionButton } from "../core/dom.js";
import { initPublicNavbar } from "../components/navbar.js";
import { showFeedbackBanner, wireUnavailableFeatures } from "../components/notifications.js";
import { getClubs, getClubById } from "../services/clubService.js";
import { getEvents, getEventById, registerForEvent } from "../services/eventService.js";
import { requestToJoinClub, getMembershipRequests } from "../services/membershipService.js";
import { getDateBoxParts, formatDisplayDate, formatDisplayTime } from "../utils/dateUtils.js";

function renderPublicClubs() {
    const grid = document.querySelector(".club-grid");
    if (!grid) return;

    const searchInput = document.querySelector(".search-box input");
    const sortSelect = document.querySelector(".sort-box select");
    const chips = document.querySelectorAll(".filter-chips .chip");
    const resultsText = document.querySelector(".results-bar strong");

    let activeCategory = "all";

    const draw = () => {
        const query = (searchInput?.value || "").trim().toLowerCase();
        const sortBy = sortSelect?.value || "";
        let clubs = getClubs().filter((club) => club.status === "active");

        if (activeCategory !== "all") {
            clubs = clubs.filter((c) => c.category.toLowerCase().includes(activeCategory));
        }
        if (query) {
            clubs = clubs.filter(
                (c) =>
                    c.name.toLowerCase().includes(query) ||
                    c.description.toLowerCase().includes(query) ||
                    c.category.toLowerCase().includes(query)
            );
        }
        if (sortBy.includes("Alphabetical")) {
            clubs = [...clubs].sort((a, b) => a.name.localeCompare(b.name));
        } else if (sortBy.includes("Members")) {
            clubs = [...clubs].sort((a, b) => b.memberIds.length - a.memberIds.length);
        }

        if (resultsText) {
            resultsText.textContent = `Showing ${clubs.length} active club${clubs.length === 1 ? "" : "s"}`;
        }

        grid.textContent = "";
        if (clubs.length === 0) {
            grid.appendChild(createEl("p", "text-muted", "No clubs match your search or category filter."));
            return;
        }

        clubs.forEach((club) => {
            const card = createEl("article", "card club-card");
            const top = createEl("div", "card-top");
            const initials = club.name.split(" ").map((w) => w[0]).join("").slice(0, 3).toUpperCase();
            top.append(
                createEl("span", "icon-box", initials),
                createEl("span", "badge badge-neutral", club.category)
            );
            const title = createEl("h2", "", club.name);
            const meta = createEl("p", "meta", `${club.memberIds.length} Active Members`);
            const desc = createEl("p", "", club.description);
            const link = createEl("a", "text-link", "View Club Details ");
            link.href = `club-details.html?id=${encodeURIComponent(club.id)}`;
            link.appendChild(createEl("span", "material-symbols-outlined", "arrow_forward"));

            card.append(top, title, meta, desc, link);
            grid.appendChild(card);
        });
    };

    chips.forEach((chip) => {
        chip.addEventListener("click", () => {
            chips.forEach((c) => c.classList.remove("active"));
            chip.classList.add("active");
            const txt = chip.textContent.toLowerCase();
            if (txt.includes("all")) activeCategory = "all";
            else if (txt.includes("technical")) activeCategory = "technical";
            else if (txt.includes("hardware")) activeCategory = "hardware";
            else if (txt.includes("security")) activeCategory = "security";
            else activeCategory = "all";
            draw();
        });
    });

    searchInput?.addEventListener("input", draw);
    sortSelect?.addEventListener("change", draw);
    draw();
}

function renderHomeFeaturedClubs() {
    const grid = document.getElementById("featuredClubs");
    if (!grid) return;

    const clubs = getClubs().filter((club) => club.status === "active").slice(0, 4);
    grid.textContent = "";

    if (clubs.length === 0) {
        grid.appendChild(createEl("p", "text-muted", "No active clubs are available right now."));
        return;
    }

    clubs.forEach((club) => {
        const column = createEl("div", "col-md-6 col-lg-3");
        const card = createEl("article", "card h-100 border-0 shadow-sm rounded-4");
        const body = createEl("div", "card-body p-4");
        const summary = createEl("div", "d-flex justify-content-between align-items-start mb-3");
        const initials = club.name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase();
        summary.append(
            createEl("span", "icon-box rounded-circle", initials),
            createEl("span", "badge bg-light text-dark", club.category)
        );

        const title = createEl("h2", "h5 fw-bold", club.name);
        const members = createEl("p", "text-muted small mb-3", `${club.memberIds.length} members`);
        const description = createEl("p", "text-secondary small", club.description);
        const details = createEl("a", "btn btn-link text-decoration-none p-0", "View Club Details");
        details.href = `public/club-details.html?id=${encodeURIComponent(club.id)}`;

        body.append(summary, title, members, description, details);
        card.appendChild(body);
        column.appendChild(card);
        grid.appendChild(column);
    });
}

function renderHomeFeaturedEvents() {
    const grid = document.getElementById("featuredEvents");
    if (!grid) return;

    const events = getEvents().filter((event) =>
        event.status === "published" && new Date(event.startAt).getTime() > Date.now()
    ).slice(0, 3);
    grid.textContent = "";

    if (events.length === 0) {
        grid.appendChild(createEl("p", "text-muted", "No upcoming published events are available."));
        return;
    }

    events.forEach((event) => {
        const column = createEl("div", "col-lg-4");
        const card = createEl("article", "card border-0 shadow-sm rounded-4 h-100");
        const body = createEl("div", "card-body p-4 d-flex flex-column");
        const dateParts = getDateBoxParts(event.startAt);
        const club = getClubById(event.clubId);
        const registered = Array.isArray(event.registeredUserIds) ? event.registeredUserIds.length : 0;
        const capacity = Number(event.capacity) || 0;
        body.append(
            createEl("span", "badge bg-primary-subtle text-primary align-self-start mb-3", `${dateParts.month} ${dateParts.day}`),
            createEl("h3", "h5 fw-bold", event.title),
            createEl("p", "text-muted small", `${formatDisplayDate(event.startAt)} at ${formatDisplayTime(event.startAt)}`),
            createEl("p", "text-secondary small", `${club ? club.name : "Campus event"} • ${event.venue}`),
            createEl("p", "small text-muted mt-auto", `${Math.max(0, capacity - registered)} seats available`)
        );
        const details = createEl("a", "btn btn-outline-primary mt-2", "View Event");
        details.href = `public/event-details.html?id=${encodeURIComponent(event.id)}`;
        body.appendChild(details);
        card.appendChild(body);
        column.appendChild(card);
        grid.appendChild(column);
    });
}

function renderPublicClubDetails() {
    const clubId = getQueryParam("id") || getClubs()[0]?.id;
    const club = getClubById(clubId);
    const main = document.querySelector("main");
    if (!main) return;

    if (!club) {
        main.textContent = "";
        const alert = createEl("div", "alert alert-warning mt-4", "Club not found. Please return to the Clubs Directory.");
        main.appendChild(alert);
        return;
    }

    const titleEl = document.querySelector(".profile-main h1");
    const descEl = document.querySelector(".profile-main p");
    const joinBtn = document.querySelector(".join-panel a, .join-panel button");
    if (titleEl) titleEl.textContent = club.name;
    if (descEl) descEl.textContent = club.description;

    if (joinBtn) {
        const user = getCurrentUser();
        const joinPanel = document.querySelector(".join-panel");
        const isMember = user && club.memberIds.includes(user.id);
        const isPending = user && getMembershipRequests(club.id).some(
            (r) => r.userId === user.id && r.status === "pending"
        );

        const btn = createActionButton({
            label: isMember ? "Already a Member" : isPending ? "Request Pending" : "Join this Club",
            action: "join-club",
            dataset: { clubId: club.id },
            className: "btn btn-primary w-100",
            disabled: Boolean(isMember || isPending)
        });

        joinBtn.replaceWith(btn);

        let feedback = createEl("div", "d-none");
        joinPanel?.appendChild(feedback);

        btn.addEventListener("click", () => {
            if (!getCurrentUser()) {
                window.location.href = "../auth/login.html";
                return;
            }
            const res = requestToJoinClub(club.id);
            if (!res.ok) {
                showFeedbackBanner(feedback, res.error, "error");
                return;
            }
            btn.textContent = "Request Pending";
            btn.disabled = true;
            showFeedbackBanner(feedback, "Membership request submitted!", "success");
        });
    }
}

function renderPublicEvents() {
    const grid = document.querySelector(".event-grid");
    if (!grid) return;

    const searchInput = document.querySelector(".search-box input");
    const clubSelect = document.querySelectorAll(".filter-toolbar select")[1];

    if (clubSelect) {
        clubSelect.textContent = "";
        clubSelect.appendChild(createEl("option", "", "All Clubs"));
        getClubs().forEach((c) => {
            const opt = createEl("option", "", c.name);
            opt.value = c.id;
            clubSelect.appendChild(opt);
        });
    }

    const draw = () => {
        const query = (searchInput?.value || "").trim().toLowerCase();
        const selectedClub = clubSelect?.value || "All Clubs";

        let events = getEvents().filter((e) => e.status === "published");
        if (selectedClub && selectedClub !== "All Clubs") {
            events = events.filter((e) => e.clubId === selectedClub);
        }
        if (query) {
            events = events.filter(
                (e) =>
                    e.title.toLowerCase().includes(query) ||
                    e.venue.toLowerCase().includes(query)
            );
        }

        grid.textContent = "";
        if (events.length === 0) {
            grid.appendChild(createEl("p", "text-muted", "No published events match your filter."));
            return;
        }

        events.forEach((ev) => {
            const club = getClubById(ev.clubId);
            const dateParts = getDateBoxParts(ev.startAt);
            const card = createEl("article", "card event-card");
            const dateBox = createEl("div", "event-date");
            dateBox.append(createEl("strong", "", dateParts.day), createEl("span", "", dateParts.month));

            const info = createEl("div", "event-info");
            info.append(
                createEl("span", "badge badge-primary", ev.category),
                createEl("h2", "", ev.title),
                createEl("p", "", club ? club.name : "CampusOS"),
                createEl("p", "", `${formatDisplayDate(ev.startAt)} • ${formatDisplayTime(ev.startAt)}`)
            );

            const link = createEl("a", "btn btn-secondary w-100", "View Details");
            link.href = `event-details.html?id=${encodeURIComponent(ev.id)}`;
            info.appendChild(link);

            card.append(dateBox, info);
            grid.appendChild(card);
        });
    };

    searchInput?.addEventListener("input", draw);
    clubSelect?.addEventListener("change", draw);
    draw();
}

function renderPublicEventDetails() {
    const eventId = getQueryParam("id") || getEvents()[0]?.id;
    const ev = getEventById(eventId);
    const main = document.querySelector("main");
    if (!main) return;

    main.textContent = "";
    if (!ev) {
        main.appendChild(createEl("div", "alert alert-warning mt-4", "Event not found."));
        return;
    }

    const user = getCurrentUser();
    const registeredUserIds = Array.isArray(ev.registeredUserIds) ? ev.registeredUserIds : [];
    const isRegistered = Boolean(user && registeredUserIds.includes(user.id));
    const seatsLeft = Math.max(0, ev.capacity - registeredUserIds.length);
    const club = getClubById(ev.clubId);
    const card = createEl("section", "dashboard-card mt-4");
    card.append(
        createEl("span", "badge badge-primary mb-2", ev.category),
        createEl("h1", "h3 fw-bold", ev.title),
        createEl("p", "text-muted", ev.description),
        createEl("p", "mb-1", `Hosted by ${club ? club.name : "CampusOS"}`),
        createEl("p", "mb-1", `${formatDisplayDate(ev.startAt)} at ${formatDisplayTime(ev.startAt)}`),
        createEl("p", "mb-3", `${ev.venue} • ${seatsLeft} of ${ev.capacity} seats available`)
    );

    const feedback = createEl("div", "d-none");
    const btn = createActionButton({
        label: ev.status !== "published" ? "Registration Closed" : isRegistered ? "Already Registered" : seatsLeft === 0 ? "Event Full" : "Register for Event",
        action: "register-event",
        dataset: { eventId: ev.id },
        className: "btn btn-primary",
        disabled: ev.status !== "published" || Boolean(isRegistered) || seatsLeft === 0
    });

    btn.addEventListener("click", () => {
        if (!getCurrentUser()) {
            window.location.href = "../auth/login.html";
            return;
        }
        const res = registerForEvent(ev.id);
        if (!res.ok) {
            showFeedbackBanner(feedback, res.error, "error");
            return;
        }
        btn.textContent = "Already Registered";
        btn.disabled = true;
        showFeedbackBanner(feedback, "Successfully registered for this event!", "success");
    });

    card.append(btn, feedback);
    main.appendChild(card);
}

document.addEventListener("DOMContentLoaded", () => {
    wireUnavailableFeatures();
    ensureSeedData();
    initPublicNavbar();

    const page = getPageFileName();
    const path = window.location.pathname;

    if (page === "index.html") {
        renderHomeFeaturedClubs();
        renderHomeFeaturedEvents();
    }

    if (path.includes("/public/")) {
        if (page === "clubs.html") renderPublicClubs();
        else if (page === "club-details.html") renderPublicClubDetails();
        else if (page === "events.html") renderPublicEvents();
        else if (page === "event-details.html") renderPublicEventDetails();
    }
});
