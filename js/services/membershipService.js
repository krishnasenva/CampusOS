import { STORAGE_KEYS, readJSON, writeJSON, generateId } from "../core/storage.js";
import { getCurrentUser } from "../core/auth.js";
import { canManageClub } from "../core/permissions.js";
import { ensureSeedData } from "../data/seedData.js";
import { getClubs } from "./clubService.js";

/**
 * Membership relationships are stored canonically on each club's `memberIds`
 * array, with pending join requests tracked in `MEMBERSHIP_REQUESTS`.
 */

export function getMembershipRequests(clubId = null) {
    ensureSeedData();
    const requests = readJSON(STORAGE_KEYS.MEMBERSHIP_REQUESTS, []);
    if (!clubId) return requests;
    return requests.filter((req) => req.clubId === clubId);
}

export function getClubsForUser(userId) {
    if (!userId) return [];
    return getClubs().filter(
        (club) => Array.isArray(club.memberIds) && club.memberIds.includes(userId)
    );
}

export function requestToJoinClub(clubId, note = "") {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        return { ok: false, error: "Please sign in to join a club." };
    }

    const clubs = getClubs();
    const club = clubs.find((item) => item.id === clubId);
    if (!club) {
        return { ok: false, error: "Club not found." };
    }

    if (club.status !== "active") {
        return { ok: false, error: "Cannot join an inactive club." };
    }

    if (club.memberIds.includes(currentUser.id)) {
        return { ok: false, error: "You are already a member of this club." };
    }

    const requests = getMembershipRequests();
    const hasPending = requests.some(
        (req) => req.clubId === clubId && req.userId === currentUser.id && req.status === "pending"
    );
    if (hasPending) {
        return { ok: false, error: "You already have a pending membership request for this club." };
    }

    const newRequest = {
        id: generateId("req"),
        clubId,
        userId: currentUser.id,
        note: String(note || "").trim(),
        status: "pending",
        requestedAt: new Date().toISOString()
    };

    if (!writeJSON(STORAGE_KEYS.MEMBERSHIP_REQUESTS, [...requests, newRequest])) {
        return { ok: false, error: "Could not submit your membership request." };
    }

    return { ok: true, request: newRequest };
}

export function reviewMembershipRequest(requestId, decision) {
    if (!["approved", "rejected"].includes(decision)) {
        return { ok: false, error: "Invalid membership decision." };
    }

    const currentUser = getCurrentUser();
    const requests = getMembershipRequests();
    const reqIndex = requests.findIndex((req) => req.id === requestId);
    if (reqIndex === -1) {
        return { ok: false, error: "Membership request not found." };
    }

    const targetRequest = requests[reqIndex];
    if (targetRequest.status !== "pending") {
        return { ok: false, error: "This membership request has already been processed." };
    }

    const clubs = getClubs();
    const clubIndex = clubs.findIndex((club) => club.id === targetRequest.clubId);
    if (clubIndex === -1) {
        return { ok: false, error: "Associated club not found." };
    }

    if (!canManageClub(currentUser, clubs[clubIndex])) {
        return { ok: false, error: "You do not have permission to review requests for this club." };
    }

    if (decision === "approved") {
        const club = clubs[clubIndex];
        if (!club.memberIds.includes(targetRequest.userId)) {
            const nextClubs = [...clubs];
            nextClubs[clubIndex] = {
                ...club,
                memberIds: [...club.memberIds, targetRequest.userId]
            };
            if (!writeJSON(STORAGE_KEYS.CLUBS, nextClubs)) {
                return { ok: false, error: "Failed to add member to club roster." };
            }
        }
    }

    const nextRequests = [...requests];
    nextRequests[reqIndex] = {
        ...targetRequest,
        status: decision,
        reviewedBy: currentUser.id,
        reviewedAt: new Date().toISOString()
    };

    if (!writeJSON(STORAGE_KEYS.MEMBERSHIP_REQUESTS, nextRequests)) {
        return { ok: false, error: "Failed to update membership request status." };
    }

    return { ok: true, request: nextRequests[reqIndex] };
}

export function leaveClub(clubId) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        return { ok: false, error: "You must be signed in." };
    }

    const clubs = getClubs();
    const index = clubs.findIndex((club) => club.id === clubId);
    if (index === -1) {
        return { ok: false, error: "Club not found." };
    }

    const club = clubs[index];
    if (!club.memberIds.includes(currentUser.id)) {
        return { ok: false, error: "You are not currently a member of this club." };
    }

    const nextClubs = [...clubs];
    nextClubs[index] = {
        ...club,
        memberIds: club.memberIds.filter((id) => id !== currentUser.id)
    };

    if (!writeJSON(STORAGE_KEYS.CLUBS, nextClubs)) {
        return { ok: false, error: "Could not update club membership." };
    }

    return { ok: true, club: nextClubs[index] };
}
