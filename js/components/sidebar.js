import { getCurrentUser, logoutUser } from "../core/auth.js";

const studentLinks = [
    ["dashboard.html", "Overview"],
    ["my-clubs.html", "My Clubs"],
    ["recommendations.html", "Recommendations"],
    ["my-events.html", "My Events"],
    ["calendar.html", "Calendar"],
    ["announcements.html", "Announcements"],
    ["propose-event.html", "Propose Event"],
    ["my-proposals.html", "My Proposals"],
    ["profile.html", "Profile & Settings"]
];

const studentRoleConfig = {
    sidebarMountId: "studentSidebar",
    headerMountId: "studentHeader",
    brandName: "CampusOS",
    portalName: "Student Portal",
    brandHref: "../index.html",
    logoutHref: "../auth/login.html",
    profileHref: "profile.html",
    announcementsHref: "announcements.html",
    links: studentLinks,
    activePages: { "club-details.html": "my-clubs.html", "event-details.html": "my-events.html" }
};

function makeStudentIcon() {
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.classList.add("student-nav-icon");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M4 5h16v14H4zM8 9h8M8 13h5");
    icon.appendChild(path);
    return icon;
}

/** Render shared dashboard navigation using a role-specific link configuration. */
export function renderRoleChrome(page, user, roleConfig) {
    const sidebarMount = document.getElementById(roleConfig.sidebarMountId);
    const headerMount = document.getElementById(roleConfig.headerMountId);
    if (!sidebarMount || !headerMount || !user) return;

    const activePage = (roleConfig.activePages || {})[page] || page;
    const aside = document.createElement("aside");
    aside.className = "sidebar";
    aside.setAttribute("aria-label", "Student portal navigation");
    const brand = document.createElement("a");
    brand.className = "brand sidebar-brand";
    brand.href = roleConfig.brandHref;
    const mark = document.createElement("span");
    mark.className = "brand-mark";
    mark.textContent = "C";
    const brandText = document.createElement("span");
    brandText.append(roleConfig.brandName);
    const brandSub = document.createElement("small");
    brandSub.textContent = roleConfig.portalName;
    brandText.appendChild(brandSub);
    brand.append(mark, brandText);

    const nav = document.createElement("nav");
    nav.className = "sidebar-nav";
    nav.setAttribute("aria-label", "Student navigation");
    roleConfig.links.forEach(([href, label]) => {
        const link = document.createElement("a");
        link.href = href;
        link.append(makeStudentIcon(), document.createTextNode(label));
        if (href === activePage) {
            link.classList.add("active");
            link.setAttribute("aria-current", "page");
        }
        nav.appendChild(link);
    });
    const logout = document.createElement("a");
    logout.className = "logout-link";
    logout.href = roleConfig.logoutHref;
    logout.textContent = "Logout";
    aside.append(brand, nav, logout);
    sidebarMount.replaceWith(aside);

    const header = document.createElement("header");
    header.className = "dashboard-header student-page-header";
    const pageTitle = document.createElement("h1");
    pageTitle.className = "h5 mb-0";
    pageTitle.textContent = roleConfig.links.find(([href]) => href === activePage)?.[1] || roleConfig.portalName;
    if (page === "dashboard.html") {
        const search = document.createElement("label");
        search.className = "dashboard-search";
        const label = document.createElement("span");
        label.className = "visually-hidden";
        label.textContent = "Filter displayed events and recommendations";
        const input = document.createElement("input");
        input.id = "studentDashboardSearch";
        input.type = "search";
        input.dataset.searchEnabled = "true";
        input.className = "form-control";
        input.placeholder = "Filter events and clubs...";
        search.append(label, input);
        header.append(search);
    } else {
        header.append(pageTitle);
    }
    const profile = document.createElement("div");
    profile.className = "header-profile";
    const semester = document.createElement("span");
    semester.className = "semester-badge";
    semester.id = "studentSemesterBadge";
    semester.textContent = `Semester ${user.semester || "—"}`;
    const announcements = document.createElement("a");
    announcements.className = "student-announcements-link";
    announcements.href = roleConfig.announcementsHref;
    announcements.setAttribute("aria-label", "View announcements");
    const bell = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    bell.setAttribute("viewBox", "0 0 24 24");
    bell.setAttribute("width", "20");
    bell.setAttribute("height", "20");
    bell.setAttribute("aria-hidden", "true");
    bell.classList.add("student-nav-icon");
    const bellPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
    bellPath.setAttribute("d", "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4");
    bell.appendChild(bellPath);
    announcements.append(bell, document.createTextNode("Announcements"));
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = user.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
    const identity = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = user.name;
    const meta = document.createElement("small");
    meta.textContent = user.department || "Student account";
    identity.append(name, meta);
    const profileLink = document.createElement("a");
    profileLink.className = "student-profile-link";
    profileLink.href = roleConfig.profileHref;
    profileLink.append(avatar, identity);
    profile.append(semester, announcements, profileLink);
    header.append(profile);
    headerMount.replaceWith(header);
}

export function renderStudentChrome(page, user) {
    renderRoleChrome(page, user, studentRoleConfig);
}

/**
 * Wire shared sidebar logout link and update header profile summary
 * when a signed-in user exists.
 */
export function initDashboardChrome() {
    const logoutLinks = document.querySelectorAll(".logout-link");
    logoutLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            event.preventDefault();
            logoutUser();
            window.location.href = "../auth/login.html";
        });
    });

    const user = getCurrentUser();
    if (!user) return;

    const profileName = document.querySelector(".header-profile strong");
    const profileMeta = document.querySelector(".header-profile small");
    const avatarEl = document.querySelector(".header-profile .avatar");

    if (profileName) {
        profileName.textContent = user.name;
    }
    if (profileMeta) {
        profileMeta.textContent = user.department || user.role;
    }
    if (avatarEl && !avatarEl.querySelector("span")) {
        const initials = user.name
            .split(" ")
            .map((part) => part[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
        avatarEl.textContent = initials;
    }
}
