/**
 * Shared localStorage interface and centralised storage keys for CampusOS V1.
 * Note: localStorage is browser-local and not a secure database.
 */

export const STORAGE_KEYS = {
    USERS: "campusos_users",
    CURRENT_USER: "campusos_current_user",
    CLUBS: "campusos_clubs",
    EVENTS: "campusos_events",
    PROPOSALS: "campusos_proposals",
    ANNOUNCEMENTS: "campusos_announcements",
    MEMBERSHIP_REQUESTS: "campusos_membership_requests",
    SEEDED_VERSION: "campusos_seeded_v1"
};

/**
 * Read and parse JSON from localStorage without overwriting corrupted data.
 */
export function readJSON(key, fallback = []) {
    try {
        const storedValue = localStorage.getItem(key);

        if (storedValue === null) {
            return fallback;
        }

        const value = JSON.parse(storedValue);

        if (Array.isArray(fallback) && !Array.isArray(value)) {
            console.error(`Stored value for "${key}" is not an array.`);
            return fallback;
        }

        return value;
    } catch (error) {
        console.error(`Could not read storage key "${key}":`, error);
        return fallback;
    }
}

/**
 * Check whether a storage key is absent. Storage errors count as present so
 * initialization never replaces data when its state cannot be confirmed.
 */
export function isKeyMissing(key) {
    try {
        return localStorage.getItem(key) === null;
    } catch (error) {
        console.error(`Could not inspect storage key "${key}":`, error);
        return false;
    }
}

/**
 * Serialise and write a value to localStorage.
 */
export function writeJSON(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error(`Could not save storage key "${key}":`, error);
        return false;
    }
}

/**
 * Remove a single key from localStorage.
 */
export function removeKey(key) {
    try {
        localStorage.removeItem(key);
        return true;
    } catch (error) {
        console.error(`Could not remove storage key "${key}":`, error);
        return false;
    }
}

/**
 * Generate a consistent string ID with a given prefix.
 */
export function generateId(prefix) {
    const timestampPart = Date.now().toString(36);
    const randomPart = Math.floor(100 + Math.random() * 900);
    return `${prefix}-${timestampPart}${randomPart}`;
}
