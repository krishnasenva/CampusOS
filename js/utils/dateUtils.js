/**
 * Shared date formatting and chronological sorting helpers.
 */

export function formatDisplayDate(isoString) {
    if (!isoString) return "TBD";
    const date = new Date(isoString);

    if (Number.isNaN(date.getTime())) {
        return "Invalid date";
    }

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

export function formatDisplayTime(isoString) {
    if (!isoString) return "";
    const date = new Date(isoString);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit"
    });
}

export function getDateBoxParts(isoString) {
    const date = new Date(isoString);

    if (Number.isNaN(date.getTime())) {
        return { day: "--", month: "TBD" };
    }

    return {
        day: String(date.getDate()),
        month: date.toLocaleDateString("en-US", { month: "short" }).toUpperCase()
    };
}

export function sortByDateAsc(records, fieldName = "startAt") {
    return [...records].sort((a, b) => {
        const timeA = new Date(a[fieldName] || 0).getTime();
        const timeB = new Date(b[fieldName] || 0).getTime();
        return timeA - timeB;
    });
}
