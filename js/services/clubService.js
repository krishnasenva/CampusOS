import { STORAGE_KEYS, readJSON, writeJSON, generateId } from "../core/storage.js";
import { ROLES, getCurrentUser, hasRole } from "../core/auth.js";
import { canManageClub } from "../core/permissions.js";
import { ensureSeedData } from "../data/seedData.js";
import { isNonEmpty, trimText } from "../utils/validation.js";

export function getClubs() {
    ensureSeedData();
    return readJSON(STORAGE_KEYS.CLUBS, []);
}

export function getClubById(clubId) {
    if (!clubId) return null;
    return getClubs().find((club) => club.id === clubId) ?? null;
}

export function createClub(payload) {
    const currentUser = getCurrentUser();
    if (!hasRole(currentUser, [ROLES.ADMIN])) {
        return { ok: false, error: "Only administrators can charter new clubs." };
    }

    const name = trimText(payload.name);
    const category = trimText(payload.category || "Technical");
    const department = trimText(payload.department);
    const description = trimText(payload.description);

    if (!isNonEmpty(name) || !isNonEmpty(description)) {
        return { ok: false, error: "Club name and description are required." };
    }

    const clubs = getClubs();
    const duplicate = clubs.some(
        (club) => club.name.toLowerCase() === name.toLowerCase()
    );
    if (duplicate) {
        return { ok: false, error: "A club with this name already exists." };
    }

    const newClub = {
        id: generateId("club"),
        code: trimText(payload.code) || `#CLUB-${clubs.length + 101}`,
        name,
        category,
        department: department || "General Campus",
        description,
        coordinatorId: payload.coordinatorId || null,
        memberIds: payload.coordinatorId ? [payload.coordinatorId] : [],
        foundedYear: new Date().getFullYear(),
        status: "active"
    };

    if (!writeJSON(STORAGE_KEYS.CLUBS, [...clubs, newClub])) {
        return { ok: false, error: "Could not save the new club." };
    }

    return { ok: true, club: newClub };
}

export function updateClub(clubId, updates) {
    const currentUser = getCurrentUser();
    const clubs = getClubs();
    const index = clubs.findIndex((club) => club.id === clubId);

    if (index === -1) {
        return { ok: false, error: "Club not found." };
    }

    const existing = clubs[index];
    if (!canManageClub(currentUser, existing)) {
        return { ok: false, error: "You do not have permission to update this club." };
    }

    const nextClub = {
        ...existing,
        name: isNonEmpty(updates.name) ? trimText(updates.name) : existing.name,
        category: isNonEmpty(updates.category) ? trimText(updates.category) : existing.category,
        department: isNonEmpty(updates.department) ? trimText(updates.department) : existing.department,
        description: isNonEmpty(updates.description) ? trimText(updates.description) : existing.description,
        status: updates.status || existing.status
    };

    const nextClubs = [...clubs];
    nextClubs[index] = nextClub;

    if (!writeJSON(STORAGE_KEYS.CLUBS, nextClubs)) {
        return { ok: false, error: "Failed to save club updates." };
    }

    return { ok: true, club: nextClub };
}

export function assignClubCoordinator(clubId, coordinatorId) {
    const currentUser = getCurrentUser();
    if (!hasRole(currentUser, [ROLES.ADMIN])) {
        return { ok: false, error: "Only administrators can assign club coordinators." };
    }

    const clubs = getClubs();
    const index = clubs.findIndex((club) => club.id === clubId);
    if (index === -1) {
        return { ok: false, error: "Club not found." };
    }

    const existing = clubs[index];
    const nextMemberIds = existing.memberIds.includes(coordinatorId)
        ? existing.memberIds
        : [...existing.memberIds, coordinatorId];

    const nextClubs = [...clubs];
    nextClubs[index] = {
        ...existing,
        coordinatorId,
        memberIds: nextMemberIds
    };

    if (!writeJSON(STORAGE_KEYS.CLUBS, nextClubs)) {
        return { ok: false, error: "Failed to assign coordinator." };
    }

    return { ok: true, club: nextClubs[index] };
}
