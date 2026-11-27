import { ROLES, getCurrentUser, hasRole, normalizeRole } from "./auth.js";

/**
 * Centralised role-based permission checks enforced before sensitive
 * feature actions execute.
 */

export function requireRole(allowedRoles) {
    const user = getCurrentUser();

    if (!user) {
        return { ok: false, error: "You must be signed in to perform this action.", user: null };
    }

    if (!hasRole(user, allowedRoles)) {
        return {
            ok: false,
            error: "Your current role does not have permission for this action.",
            user
        };
    }

    return { ok: true, user };
}

export function canManageClub(user, club) {
    if (!user || !club) return false;
    const role = normalizeRole(user.role);

    if (role === ROLES.ADMIN) return true;
    if (role === ROLES.COORDINATOR && club.coordinatorId === user.id) return true;

    return false;
}

export function canManageEvent(user, club) {
    return canManageClub(user, club);
}

export function canReviewProposal(user, club) {
    if (!user) return false;
    const role = normalizeRole(user.role);

    if (role === ROLES.ADMIN) return true;
    if (role === ROLES.COORDINATOR && club && club.coordinatorId === user.id) {
        return true;
    }

    return false;
}

export function canManageUsers(user) {
    return hasRole(user, [ROLES.ADMIN]);
}

export function canManageAnnouncements(user, club = null) {
    if (!user) return false;
    const role = normalizeRole(user.role);

    if (role === ROLES.ADMIN) return true;
    if (role === ROLES.COORDINATOR && club && club.coordinatorId === user.id) {
        return true;
    }

    return false;
}
