import { STORAGE_KEYS, readJSON, writeJSON, removeKey, generateId } from "./storage.js";
import { ensureSeedData } from "../data/seedData.js";

/**
 * CampusOS V1 demonstration authentication helper.
 * Note: localStorage-based auth is for academic demonstration only and
 * does not enforce server-side security boundaries.
 */

export const ROLES = {
    STUDENT: "student",
    COORDINATOR: "coordinator",
    ADMIN: "admin"
};

// CampusOS V1 uses one published demo passcode; it is not real authentication.
export const DEMO_PASSWORD = "campusos-demo";

/**
 * Normalise role strings so "coordinator" is always used consistently.
 */
export function normalizeRole(role) {
    if (typeof role !== "string") return "";
    const cleaned = role.trim().toLowerCase();
    if (cleaned === "leader" || cleaned === "club-coordinator") {
        return ROLES.COORDINATOR;
    }
    return cleaned;
}

/**
 * Return the currently signed-in user record from localStorage, or null.
 */
export function getCurrentUser() {
    ensureSeedData();
    const sessionUser = readJSON(STORAGE_KEYS.CURRENT_USER, null);

    if (!sessionUser || !sessionUser.id) {
        return null;
    }

    const users = readJSON(STORAGE_KEYS.USERS, []);
    const matched = users.find((user) => user.id === sessionUser.id);
    return matched ?? sessionUser;
}

/**
 * Set the active demonstration user by email.
 */
export function loginWithEmail(email, password) {
    ensureSeedData();
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!normalizedEmail) {
        return { ok: false, error: "Please enter your institutional email address." };
    }

    if (password !== DEMO_PASSWORD) {
        return { ok: false, error: "The demo password is incorrect." };
    }

    const users = readJSON(STORAGE_KEYS.USERS, []);
    const matchedUser = users.find(
        (user) => user.email.toLowerCase() === normalizedEmail
    );

    if (!matchedUser) {
        return {
            ok: false,
            error: "No CampusOS account found for that email. Try a demo account or register."
        };
    }

    if (matchedUser.status === "suspended") {
        return { ok: false, error: "This account is currently suspended." };
    }

    const saved = writeJSON(STORAGE_KEYS.CURRENT_USER, matchedUser);
    if (!saved) {
        return { ok: false, error: "Could not save your session in localStorage." };
    }

    return { ok: true, user: matchedUser };
}

/**
 * Register a new student account in localStorage (public self-registration
 * always provisions the "student" role).
 */
export function registerStudent(payload) {
    ensureSeedData();
    const name = String(payload.name || "").trim();
    const email = String(payload.email || "").trim().toLowerCase();
    const studentId = String(payload.studentId || "").trim();
    const department = String(payload.department || "").trim();
    const semester = Number(payload.semester) || 1;
    const skillLevel = String(payload.skillLevel || "beginner").trim();
    const academicTrack = String(payload.academicTrack || "").trim();
    const interests = Array.isArray(payload.interests) ? payload.interests : [];
    const gpa = payload.gpa === "" || payload.gpa === undefined || payload.gpa === null
        ? null
        : Number(payload.gpa);

    if (!name || !email || !studentId || !department) {
        return { ok: false, error: "Please complete all required registration fields." };
    }

    if (payload.gpa !== "" && payload.gpa !== undefined && payload.gpa !== null
        && (!Number.isFinite(gpa) || gpa < 0 || gpa > 4)) {
        return { ok: false, error: "GPA must be between 0.00 and 4.00." };
    }

    const users = readJSON(STORAGE_KEYS.USERS, []);
    const duplicate = users.some((user) => user.email.toLowerCase() === email);

    if (duplicate) {
        return { ok: false, error: "An account with this institutional email already exists." };
    }

    const newUser = {
        id: generateId("user"),
        name,
        email,
        studentId,
        role: ROLES.STUDENT,
        department,
        semester,
        academicTrack,
        interests,
        skillLevel,
        gpa,
        status: "active"
    };

    const updatedUsers = [...users, newUser];
    if (!writeJSON(STORAGE_KEYS.USERS, updatedUsers)) {
        return { ok: false, error: "Unable to save the new student account." };
    }

    if (!writeJSON(STORAGE_KEYS.CURRENT_USER, newUser)) {
        writeJSON(STORAGE_KEYS.USERS, users);
        return { ok: false, error: "Unable to start a session for the new student." };
    }
    return { ok: true, user: newUser };
}

/**
 * Clear the current user session.
 */
export function logoutUser() {
    return removeKey(STORAGE_KEYS.CURRENT_USER);
}

/**
 * Check if the current user holds one of the allowed roles.
 */
export function hasRole(user, allowedRoles) {
    if (!user || !user.role) return false;
    const role = normalizeRole(user.role);
    const list = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    return list.map(normalizeRole).includes(role);
}

/**
 * Return the dashboard path for a given user role.
 */
export function getDashboardUrlForRole(role, prefix = "../") {
    const normalized = normalizeRole(role);
    if (normalized === ROLES.ADMIN) return `${prefix}admin/dashboard.html`;
    if (normalized === ROLES.COORDINATOR) return `${prefix}leader/dashboard.html`;
    return `${prefix}student/dashboard.html`;
}

/**
 * Front-end V1 route guard for protected role directories.
 * Redirects unauthenticated users to login and wrong-role users to their own dashboard.
 */
export function guardProtectedPage(allowedRoles) {
    const user = getCurrentUser();
    if (!user) {
        window.location.replace("../auth/login.html");
        return null;
    }

    if (!hasRole(user, allowedRoles)) {
        window.location.replace(getDashboardUrlForRole(user.role, "../"));
        return null;
    }

    return user;
}
