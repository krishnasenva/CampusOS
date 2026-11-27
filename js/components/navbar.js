import { getCurrentUser, logoutUser, getDashboardUrlForRole } from "../core/auth.js";

/**
 * Update public navbar actions when a demo user is signed in.
 */
export function initPublicNavbar(rootPrefix = null) {
    const prefix = rootPrefix !== null
        ? rootPrefix
        : (window.location.pathname.includes("/public/") ? "../" : "");
    const user = getCurrentUser();
    const loginLinks = document.querySelectorAll(`a[href$="auth/login.html"]`);

    if (!user || loginLinks.length === 0) return;

    loginLinks.forEach((link) => {
        if (link.closest(".nav-actions") || link.closest(".navbar")) {
            link.textContent = "Dashboard";
            link.setAttribute("href", getDashboardUrlForRole(user.role, prefix));
        }
    });

    const registerLinks = document.querySelectorAll(`a[href$="auth/register.html"]`);
    registerLinks.forEach((link) => {
        if (link.closest(".nav-actions") || link.closest(".navbar")) {
            link.textContent = "Logout";
            link.setAttribute("href", "#logout");
            link.addEventListener("click", (event) => {
                event.preventDefault();
                logoutUser();
                window.location.href = `${prefix}auth/login.html`;
            });
        }
    });
}
