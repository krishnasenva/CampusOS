import { getEvents } from "./eventService.js";

function normalizeDepartment(department) {
    const normalized = String(department || "").trim().toLowerCase();
    const knownDepartments = {
        computing: "school of computing & data sciences",
        ece: "electrical & computer engineering (ece)",
        bme: "biomedical engineering & biotech",
        mech: "mechanical & aerospace engineering",
        humanities: "liberal arts, humanities & debate",
        business: "school of technology management"
    };

    return knownDepartments[normalized] || normalized;
}

/**
 * Deterministic rule-based workshop recommendation engine.
 * Scores published workshops using department alignment, semester
 * eligibility, and overlapping academic interest tags.
 */

export function scoreWorkshopForStudent(event, student) {
    if (!event || !student) return null;
    if (event.status !== "published") return null;

    const semester = Number(student.semester) || 1;
    const minSem = Number(event.minSemester) || 1;
    const maxSem = Number(event.maxSemester) || 8;

    if (semester < minSem || semester > maxSem) {
        return null;
    }

    if (new Date(event.startAt).getTime() <= Date.now()) {
        return null;
    }

    let score = 0;
    const reasons = [];

    const targetDepts = Array.isArray(event.targetDepartments) ? event.targetDepartments : [];
    const studentDepartment = normalizeDepartment(student.department);
    let departmentMatches = false;
    for (const department of targetDepts) {
        if (normalizeDepartment(department) === studentDepartment) {
            departmentMatches = true;
        }
    }
    if (targetDepts.length > 0 && !departmentMatches) {
        return null;
    }
    if (targetDepts.length === 0 || departmentMatches) {
        score += 40;
        reasons.push("Matches your academic department");
    }

    score += 30;
    reasons.push(`Eligible for Semester ${semester}`);

    const studentInterests = Array.isArray(student.interests)
        ? student.interests.map((tag) => tag.toLowerCase())
        : [];
    const eventTags = Array.isArray(event.tags)
        ? event.tags.map((tag) => tag.toLowerCase())
        : [];

    const matchedTags = eventTags.filter((tag) => studentInterests.includes(tag));
    if (matchedTags.length > 0) {
        score += Math.min(30, matchedTags.length * 10);
        reasons.push(`Matches interests: ${matchedTags.join(", ")}`);
    }

    return {
        event,
        matchScore: Math.min(100, score),
        reasons
    };
}

export function getRecommendedWorkshopsForStudent(student) {
    if (!student) return [];

    return getEvents()
        .map((event) => scoreWorkshopForStudent(event, student))
        .filter((item) => item !== null)
        .sort((a, b) => b.matchScore - a.matchScore);
}
