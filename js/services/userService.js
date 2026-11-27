import { STORAGE_KEYS, readJSON, writeJSON } from "../core/storage.js";
import { ROLES, getCurrentUser, normalizeRole } from "../core/auth.js";
import { canManageUsers } from "../core/permissions.js";
import { ensureSeedData } from "../data/seedData.js";
import { isNonEmpty, isIntegerInRange } from "../utils/validation.js";

export function getUsers() {
    ensureSeedData();
    return readJSON(STORAGE_KEYS.USERS, []);
}

export function getUserById(userId) {
    if (!userId) return null;
    return getUsers().find((user) => user.id === userId) ?? null;
}

export function updateUserProfile(userId, updates) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        return { ok: false, error: "You must be signed in to update a profile." };
    }

    const isSelf = currentUser.id === userId;
    if (!isSelf && !canManageUsers(currentUser)) {
        return { ok: false, error: "You are not allowed to update this user profile." };
    }

    const users = getUsers();
    const index = users.findIndex((user) => user.id === userId);
    if (index === -1) {
        return { ok: false, error: "User record not found." };
    }

    const existing = users[index];
    const nextName = isNonEmpty(updates.name) ? updates.name.trim() : existing.name;
    const nextDepartment = isNonEmpty(updates.department)
        ? updates.department.trim()
        : existing.department;
    const nextSemester = updates.semester !== undefined && isIntegerInRange(Number(updates.semester), 0, 12)
        ? Number(updates.semester)
        : existing.semester;
    const nextGpa = updates.gpa === undefined
        ? existing.gpa ?? null
        : updates.gpa === "" || updates.gpa === null
            ? null
            : Number(updates.gpa);

    if (nextGpa !== null && (!Number.isFinite(nextGpa) || nextGpa < 0 || nextGpa > 4)) {
        return { ok: false, error: "GPA must be between 0.00 and 4.00." };
    }

    const updatedUser = {
        ...existing,
        name: nextName,
        department: nextDepartment,
        semester: nextSemester,
        interests: Array.isArray(updates.interests) ? updates.interests : existing.interests,
        academicTrack: updates.academicTrack || existing.academicTrack || "",
        gpa: nextGpa,
        skillLevel: updates.skillLevel || existing.skillLevel
    };

    const nextUsers = [...users];
    nextUsers[index] = updatedUser;

    if (!writeJSON(STORAGE_KEYS.USERS, nextUsers)) {
        return { ok: false, error: "Could not save user profile changes." };
    }

    if (isSelf) {
        if (!writeJSON(STORAGE_KEYS.CURRENT_USER, updatedUser)) {
            writeJSON(STORAGE_KEYS.USERS, users);
            return { ok: false, error: "Could not update the current-user session." };
        }
    }

    return { ok: true, user: updatedUser };
}

export function updateUserRole(userId, nextRole) {
    const currentUser = getCurrentUser();
    if (!canManageUsers(currentUser)) {
        return { ok: false, error: "Only administrators can change user roles." };
    }

    const normalized = normalizeRole(nextRole);
    if (![ROLES.STUDENT, ROLES.COORDINATOR, ROLES.ADMIN].includes(normalized)) {
        return { ok: false, error: "Invalid role specified." };
    }

    const users = getUsers();
    const index = users.findIndex((user) => user.id === userId);
    if (index === -1) {
        return { ok: false, error: "User not found." };
    }

    const nextUsers = [...users];
    nextUsers[index] = { ...users[index], role: normalized };

    if (!writeJSON(STORAGE_KEYS.USERS, nextUsers)) {
        return { ok: false, error: "Failed to update user role." };
    }

    return { ok: true, user: nextUsers[index] };
}

export function toggleUserStatus(userId) {
    const currentUser = getCurrentUser();
    if (!canManageUsers(currentUser)) {
        return { ok: false, error: "Only administrators can change account status." };
    }

    const users = getUsers();
    const index = users.findIndex((user) => user.id === userId);
    if (index === -1) {
        return { ok: false, error: "User not found." };
    }

    const nextStatus = users[index].status === "suspended" ? "active" : "suspended";
    const nextUsers = [...users];
    nextUsers[index] = { ...users[index], status: nextStatus };

    if (!writeJSON(STORAGE_KEYS.USERS, nextUsers)) {
        return { ok: false, error: "Failed to update account status." };
    }

    return { ok: true, user: nextUsers[index] };
}
