import { STORAGE_KEYS, readJSON, writeJSON, generateId } from "../core/storage.js";
import { getCurrentUser } from "../core/auth.js";
import { canManageAnnouncements } from "../core/permissions.js";
import { ensureSeedData } from "../data/seedData.js";
import { getClubById } from "./clubService.js";
import { isNonEmpty, trimText } from "../utils/validation.js";

export function getAnnouncements(onlyPublished = true) {
    ensureSeedData();
    const list = readJSON(STORAGE_KEYS.ANNOUNCEMENTS, []);
    const filtered = onlyPublished
        ? list.filter((item) => item.status === "published")
        : list;

    return [...filtered].sort(
        (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
}

export function createAnnouncement(payload) {
    const currentUser = getCurrentUser();
    const club = payload.clubId ? getClubById(payload.clubId) : null;

    if (!canManageAnnouncements(currentUser, club)) {
        return { ok: false, error: "You do not have permission to post announcements." };
    }

    const title = trimText(payload.title);
    const body = trimText(payload.body);
    if (!isNonEmpty(title) || !isNonEmpty(body)) {
        return { ok: false, error: "Announcement title and message are required." };
    }

    const newAnnouncement = {
        id: generateId("ann"),
        title,
        body,
        authorId: currentUser.id,
        scope: club ? "club" : "campus",
        clubId: club ? club.id : null,
        status: payload.status === "draft" ? "draft" : "published",
        publishedAt: new Date().toISOString()
    };

    const existing = readJSON(STORAGE_KEYS.ANNOUNCEMENTS, []);
    if (!writeJSON(STORAGE_KEYS.ANNOUNCEMENTS, [newAnnouncement, ...existing])) {
        return { ok: false, error: "Failed to save announcement." };
    }

    return { ok: true, announcement: newAnnouncement };
}

export function deleteAnnouncement(announcementId) {
    const currentUser = getCurrentUser();
    const list = readJSON(STORAGE_KEYS.ANNOUNCEMENTS, []);
    const target = list.find((item) => item.id === announcementId);

    if (!target) {
        return { ok: false, error: "Announcement not found." };
    }

    const club = target.clubId ? getClubById(target.clubId) : null;
    if (!canManageAnnouncements(currentUser, club)) {
        return { ok: false, error: "You do not have permission to delete this announcement." };
    }

    const nextList = list.filter((item) => item.id !== announcementId);
    if (!writeJSON(STORAGE_KEYS.ANNOUNCEMENTS, nextList)) {
        return { ok: false, error: "Failed to delete announcement." };
    }

    return { ok: true };
}
