import { STORAGE_KEYS, readJSON, writeJSON, generateId } from "../core/storage.js";
import { ROLES, getCurrentUser, hasRole } from "../core/auth.js";
import { canManageEvent, canReviewProposal } from "../core/permissions.js";
import { ensureSeedData } from "../data/seedData.js";
import { getClubById } from "./clubService.js";
import { isNonEmpty, isIntegerInRange, isValidDateInput, trimText } from "../utils/validation.js";
import { sortByDateAsc } from "../utils/dateUtils.js";

export function getEvents() {
    ensureSeedData();
    return sortByDateAsc(readJSON(STORAGE_KEYS.EVENTS, []), "startAt");
}

export function getEventById(eventId) {
    if (!eventId) return null;
    return getEvents().find((event) => event.id === eventId) ?? null;
}

export function getEventsForUser(userId) {
    if (!userId) return [];
    return getEvents().filter(
        (event) => Array.isArray(event.registeredUserIds) && event.registeredUserIds.includes(userId)
    );
}

export function createEvent(payload) {
    const currentUser = getCurrentUser();
    const club = getClubById(payload.clubId);

    if (!canManageEvent(currentUser, club)) {
        return { ok: false, error: "You do not have permission to create events for this club." };
    }

    const title = trimText(payload.title);
    const venue = trimText(payload.venue);
    const capacity = Number(payload.capacity);
    const minSemester = Number(payload.minSemester) || 1;
    const maxSemester = Number(payload.maxSemester) || 8;

    if (!isNonEmpty(title) || !isNonEmpty(venue) || !isValidDateInput(payload.startAt)) {
        return { ok: false, error: "Title, valid date/time, and venue are required." };
    }

    if (!isIntegerInRange(capacity, 1, 2000)) {
        return { ok: false, error: "Capacity must be a whole number between 1 and 2000." };
    }

    if (!isIntegerInRange(minSemester, 1, 8) || !isIntegerInRange(maxSemester, minSemester, 8)) {
        return { ok: false, error: "Choose a valid semester range from 1 to 8." };
    }

    const newEvent = {
        id: generateId("event"),
        clubId: club.id,
        title,
        category: trimText(payload.category || "Workshop"),
        description: trimText(payload.description),
        startAt: payload.startAt,
        venue,
        capacity,
        targetDepartments: Array.isArray(payload.targetDepartments) ? payload.targetDepartments : [],
        minSemester,
        maxSemester,
        tags: Array.isArray(payload.tags) ? payload.tags : [],
        registeredUserIds: [],
        status: payload.status || "published"
    };

    const events = readJSON(STORAGE_KEYS.EVENTS, []);
    if (!writeJSON(STORAGE_KEYS.EVENTS, [...events, newEvent])) {
        return { ok: false, error: "Could not save the new event." };
    }

    return { ok: true, event: newEvent };
}

export function updateEvent(eventId, updates) {
    const currentUser = getCurrentUser();
    const events = readJSON(STORAGE_KEYS.EVENTS, []);
    const index = events.findIndex((item) => item.id === eventId);

    if (index === -1) {
        return { ok: false, error: "Event not found." };
    }

    const existing = events[index];
    const club = getClubById(existing.clubId);
    if (!canManageEvent(currentUser, club)) {
        return { ok: false, error: "You do not have permission to edit this event." };
    }

    const nextTitle = updates.title !== undefined ? trimText(updates.title) : existing.title;
    const nextVenue = updates.venue !== undefined ? trimText(updates.venue) : existing.venue;
    const nextStartAt = updates.startAt !== undefined ? updates.startAt : existing.startAt;
    const nextCapacity = updates.capacity !== undefined ? Number(updates.capacity) : existing.capacity;
    const nextMinSemester = updates.minSemester !== undefined
        ? Number(updates.minSemester)
        : Number(existing.minSemester) || 1;
    const nextMaxSemester = updates.maxSemester !== undefined
        ? Number(updates.maxSemester)
        : Number(existing.maxSemester) || 8;

    if (!isNonEmpty(nextTitle) || !isNonEmpty(nextVenue) || !isValidDateInput(nextStartAt)) {
        return { ok: false, error: "Title, valid date/time, and venue are required." };
    }

    if (!isIntegerInRange(nextCapacity, 1, 2000)) {
        return { ok: false, error: "Capacity must be a whole number between 1 and 2000." };
    }

    if (!isIntegerInRange(nextMinSemester, 1, 8)
        || !isIntegerInRange(nextMaxSemester, nextMinSemester, 8)) {
        return { ok: false, error: "Choose a valid semester range from 1 to 8." };
    }

    const nextEvent = {
        ...existing,
        title: nextTitle,
        category: updates.category !== undefined ? trimText(updates.category) : existing.category,
        description: updates.description !== undefined ? trimText(updates.description) : existing.description,
        startAt: nextStartAt,
        venue: nextVenue,
        capacity: nextCapacity,
        targetDepartments: Array.isArray(updates.targetDepartments)
            ? updates.targetDepartments
            : existing.targetDepartments,
        minSemester: nextMinSemester,
        maxSemester: nextMaxSemester,
        status: updates.status || existing.status
    };

    const nextEvents = [...events];
    nextEvents[index] = nextEvent;

    if (!writeJSON(STORAGE_KEYS.EVENTS, nextEvents)) {
        return { ok: false, error: "Failed to save event updates." };
    }

    return { ok: true, event: nextEvent };
}

export function cancelEvent(eventId) {
    const currentUser = getCurrentUser();
    const events = readJSON(STORAGE_KEYS.EVENTS, []);
    const index = events.findIndex((item) => item.id === eventId);

    if (index === -1) {
        return { ok: false, error: "Event not found." };
    }

    const club = getClubById(events[index].clubId);
    if (!canManageEvent(currentUser, club)) {
        return { ok: false, error: "You do not have permission to cancel this event." };
    }

    const nextEvents = [...events];
    nextEvents[index] = { ...events[index], status: "cancelled" };

    if (!writeJSON(STORAGE_KEYS.EVENTS, nextEvents)) {
        return { ok: false, error: "Failed to cancel event." };
    }

    return { ok: true, event: nextEvents[index] };
}

export function registerForEvent(eventId) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        return { ok: false, error: "Please sign in to register for events." };
    }

    const events = readJSON(STORAGE_KEYS.EVENTS, []);
    const index = events.findIndex((item) => item.id === eventId);
    if (index === -1) {
        return { ok: false, error: "Event not found." };
    }

    const event = events[index];
    if (event.status !== "published") {
        return { ok: false, error: "Registration is only open for published events." };
    }

    if (new Date(event.startAt).getTime() <= Date.now()) {
        return { ok: false, error: "Registration is closed for past events." };
    }

    const targetDepartments = Array.isArray(event.targetDepartments)
        ? event.targetDepartments
        : [];
    if (targetDepartments.length > 0 && !targetDepartments.includes(currentUser.department)) {
        return { ok: false, error: "This event is not open to your department." };
    }

    const semester = Number(currentUser.semester) || 1;
    if (semester < (Number(event.minSemester) || 1)
        || semester > (Number(event.maxSemester) || 8)) {
        return { ok: false, error: "This event is not open to your semester." };
    }

    const registeredUserIds = Array.isArray(event.registeredUserIds)
        ? event.registeredUserIds
        : [];
    if (registeredUserIds.includes(currentUser.id)) {
        return { ok: false, error: "You are already registered for this event." };
    }

    if (registeredUserIds.length >= event.capacity) {
        return { ok: false, error: "This event has reached full capacity." };
    }

    const nextEvents = [...events];
    nextEvents[index] = {
        ...event,
        registeredUserIds: [...registeredUserIds, currentUser.id]
    };

    if (!writeJSON(STORAGE_KEYS.EVENTS, nextEvents)) {
        return { ok: false, error: "Could not complete registration." };
    }

    return { ok: true, event: nextEvents[index] };
}

export function unregisterFromEvent(eventId) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        return { ok: false, error: "Please sign in first." };
    }

    const events = readJSON(STORAGE_KEYS.EVENTS, []);
    const index = events.findIndex((item) => item.id === eventId);
    if (index === -1) {
        return { ok: false, error: "Event not found." };
    }

    const event = events[index];
    const registeredUserIds = Array.isArray(event.registeredUserIds)
        ? event.registeredUserIds
        : [];
    const nextEvents = [...events];
    nextEvents[index] = {
        ...event,
        registeredUserIds: registeredUserIds.filter((id) => id !== currentUser.id)
    };

    if (!writeJSON(STORAGE_KEYS.EVENTS, nextEvents)) {
        return { ok: false, error: "Could not cancel your registration." };
    }

    return { ok: true, event: nextEvents[index] };
}

/* ---- Event Proposals ---- */

export function getProposals() {
    ensureSeedData();
    return readJSON(STORAGE_KEYS.PROPOSALS, []);
}

export function createProposal(payload) {
    const currentUser = getCurrentUser();
    if (!hasRole(currentUser, [ROLES.STUDENT, ROLES.COORDINATOR, ROLES.ADMIN])) {
        return { ok: false, error: "You must be signed in to submit a proposal." };
    }

    const title = trimText(payload.title);
    const description = trimText(payload.description);
    const venue = trimText(payload.venue);
    const clubId = trimText(payload.clubId);
    const club = getClubById(clubId);
    const capacity = Number(payload.estimatedCapacity);

    if (!club || club.status !== "active") {
        return { ok: false, error: "Choose an active club for this proposal." };
    }

    if (!isNonEmpty(title) || !isNonEmpty(description) || !isNonEmpty(venue)
        || !isValidDateInput(payload.proposedDate)) {
        return { ok: false, error: "Title, description, venue, and a valid proposed date are required." };
    }

    if (!isIntegerInRange(capacity, 1, 500)) {
        return { ok: false, error: "Expected attendance must be a whole number from 1 to 500." };
    }

    const newProposal = {
        id: generateId("proposal"),
        clubId,
        submittedBy: currentUser.id,
        title,
        category: trimText(payload.category || "Workshop"),
        description,
        proposedDate: payload.proposedDate,
        venue: venue || "TBD",
        estimatedCapacity: capacity,
        status: "pending",
        submittedAt: new Date().toISOString(),
        reviewedBy: null,
        reviewNote: ""
    };

    const proposals = getProposals();
    if (!writeJSON(STORAGE_KEYS.PROPOSALS, [...proposals, newProposal])) {
        return { ok: false, error: "Failed to save proposal." };
    }

    return { ok: true, proposal: newProposal };
}

export function reviewProposal(proposalId, decision, reviewNote = "") {
    if (!["approved", "rejected"].includes(decision)) {
        return { ok: false, error: "Invalid proposal decision." };
    }

    const currentUser = getCurrentUser();
    const proposals = getProposals();
    const index = proposals.findIndex((item) => item.id === proposalId);
    if (index === -1) {
        return { ok: false, error: "Proposal not found." };
    }

    const proposal = proposals[index];
    if (proposal.status !== "pending") {
        return { ok: false, error: "Completed proposals cannot be reviewed again." };
    }

    const club = getClubById(proposal.clubId);
    if (!canReviewProposal(currentUser, club)) {
        return { ok: false, error: "You are not authorised to review this proposal." };
    }

    const nextProposals = [...proposals];
    nextProposals[index] = {
        ...proposal,
        status: decision,
        reviewedBy: currentUser.id,
        reviewNote: trimText(reviewNote)
    };

    if (!writeJSON(STORAGE_KEYS.PROPOSALS, nextProposals)) {
        return { ok: false, error: "Failed to save proposal review." };
    }

    return { ok: true, proposal: nextProposals[index] };
}
