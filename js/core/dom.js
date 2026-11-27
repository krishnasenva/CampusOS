/**
 * Shared DOM helpers for safe element creation (using textContent) and URL params.
 */

export function createEl(tag, className = "", text = "") {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== "" && text !== null && text !== undefined) {
        el.textContent = String(text);
    }
    return el;
}

export function getQueryParam(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
}

export function getPageFileName() {
    return window.location.pathname.split("/").pop() || "index.html";
}

export function createActionButton({ label, action, dataset = {}, className = "btn btn-sm btn-primary", disabled = false }) {
    const btn = createEl("button", className, label);
    btn.type = "button";
    btn.dataset.action = action;
    btn.disabled = disabled;
    Object.entries(dataset).forEach(([key, val]) => {
        btn.dataset[key] = val;
    });
    return btn;
}
