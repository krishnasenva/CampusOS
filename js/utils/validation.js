/**
 * Reusable input validation helpers.
 */

export function trimText(value) {
    return String(value ?? "").trim();
}

export function isNonEmpty(value) {
    return trimText(value).length > 0;
}

export function isValidEmail(email) {
    const cleaned = trimText(email);
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned);
}

export function isInstitutionalEmail(email, domain = "@campus.edu") {
    const cleaned = trimText(email).toLowerCase();
    return isValidEmail(cleaned) && cleaned.endsWith(domain.toLowerCase());
}

export function isIntegerInRange(value, min, max) {
    const num = Number(value);
    return Number.isInteger(num) && num >= min && num <= max;
}

export function isValidDateInput(value) {
    if (!isNonEmpty(value)) return false;
    const parsed = new Date(value);
    return !Number.isNaN(parsed.getTime());
}
