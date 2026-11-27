/**
 * Safe alert banner helper using textContent to prevent HTML injection.
 */

export function showFeedbackBanner(container, message, variant = "info") {
    if (!container) return;

    const bsVariant = variant === "error" ? "danger" : variant;
    container.className = `alert alert-${bsVariant} mt-3`;
    container.setAttribute("role", "alert");
    container.textContent = message;
    container.classList.remove("d-none");
}

export function clearFeedbackBanner(container) {
    if (!container) return;
    container.textContent = "";
    container.classList.add("d-none");
}

/** Connect explicitly marked V1 placeholders to the standard alert. */
export function wireUnavailableFeatures(root = document) {
    // Prototype buttons without an in-scope action and bare placeholder links
    // must not look like working controls. Working Bootstrap controls and
    // application actions have explicit data attributes and remain untouched.
    root.querySelectorAll('a[href="#"]:not([data-bs-toggle]), a[href="#!"]:not([data-bs-toggle])').forEach((link) => {
        link.setAttribute("data-feature-unavailable", "");
    });

    root.querySelectorAll(
        'button[type="button"]:not([data-action]):not([data-feature-unavailable]):not([data-bs-toggle]):not([data-bs-dismiss]):not([data-demo-email]):not(#togglePasswordBtn):not(.chip)'
    ).forEach((button) => {
        button.setAttribute("data-feature-unavailable", "");
    });

    if (document.body.classList.contains("dashboard-body")) {
        root.querySelectorAll(".dashboard-search input:not([data-search-enabled]), main input[type='search']:not([data-search-enabled]), main select:not(form select)")
            .forEach((control) => control.setAttribute("data-feature-unavailable", ""));
    }

    root.querySelectorAll("[data-feature-unavailable]").forEach((control) => {
        control.addEventListener("click", (event) => {
            event.preventDefault();
            window.alert("This feature is currently unavailable.");
        });
    });
}
