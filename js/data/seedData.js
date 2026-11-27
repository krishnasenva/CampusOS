import { STORAGE_KEYS, isKeyMissing, writeJSON } from "../core/storage.js";

/**
 * Initial demonstration records for CampusOS V1.
 * Note: No real passwords are stored in localStorage.
 */

export const SEED_USERS = [
    {
        id: "user-001",
        name: "Alex Morgan",
        email: "alex.morgan@campus.edu",
        studentId: "#84920",
        role: "student",
        department: "School of Computing & Data Sciences",
        semester: 3,
        interests: ["react", "ai", "cloud", "web"],
        skillLevel: "intermediate",
        status: "active"
    },
    {
        id: "user-002",
        name: "Sarah Jenkins",
        email: "sarah.jenkins@campus.edu",
        studentId: "#72104",
        role: "coordinator",
        department: "School of Computing & Data Sciences",
        semester: 6,
        interests: ["ai", "ml", "llm", "python"],
        skillLevel: "advanced",
        status: "active"
    },
    {
        id: "user-003",
        name: "Dean Vance",
        email: "dean.vance@campus.edu",
        studentId: "#00102",
        role: "admin",
        department: "Office of Student Affairs",
        semester: 0,
        interests: [],
        skillLevel: "advanced",
        status: "active"
    },
    {
        id: "user-004",
        name: "Jordan Reed",
        email: "jordan.reed@campus.edu",
        studentId: "#85112",
        role: "student",
        department: "School of Computing & Data Sciences",
        semester: 4,
        interests: ["security", "ctf", "network"],
        skillLevel: "beginner",
        status: "active"
    },
    {
        id: "user-005",
        name: "Nia Lewis",
        email: "nia.lewis@campus.edu",
        studentId: "#83209",
        role: "student",
        department: "Electrical & Computer Engineering (ECE)",
        semester: 5,
        interests: ["robotics", "iot", "embedded"],
        skillLevel: "intermediate",
        status: "active"
    }
];

export const SEED_CLUBS = [
    {
        id: "club-001",
        code: "#ACM-101",
        name: "ACM Student Chapter",
        category: "Technical",
        department: "School of Computing & Data Sciences",
        description: "Fostering competitive programming, systems engineering, and modern web workshops.",
        coordinatorId: "user-002",
        memberIds: ["user-001", "user-002", "user-004"],
        foundedYear: 2018,
        status: "active"
    },
    {
        id: "club-002",
        code: "#AIML-112",
        name: "AI & Machine Learning Guild",
        category: "Technical",
        department: "School of Computing & Data Sciences",
        description: "Hands-on deep learning, LLMs, and applied research workshops across St. Jude College.",
        coordinatorId: "user-002",
        memberIds: ["user-001", "user-002"],
        foundedYear: 2021,
        status: "active"
    },
    {
        id: "club-003",
        code: "#CSEC-204",
        name: "CyberSec Circle",
        category: "Security",
        department: "School of Computing & Data Sciences",
        description: "Ethical hacking, defense CTFs, and zero-trust systems challenges for student leaders.",
        coordinatorId: "user-004",
        memberIds: ["user-004"],
        foundedYear: 2020,
        status: "active"
    },
    {
        id: "club-004",
        code: "#ROBO-305",
        name: "Robotics & IoT Lab",
        category: "Hardware",
        department: "Electrical & Computer Engineering (ECE)",
        description: "Embedded systems, microcontrollers, and autonomous robotics built through practical labs.",
        coordinatorId: "user-005",
        memberIds: ["user-001", "user-005"],
        foundedYear: 2019,
        status: "active"
    }
];

export const SEED_EVENTS = [
    {
        id: "event-001",
        clubId: "club-001",
        title: "React & Modern Frontend Workshop",
        category: "Workshop",
        description: "Hands-on workshop covering component architecture, state management, and accessible UI patterns.",
        startAt: "2026-12-10T10:00:00",
        venue: "Turing Computing Hall, Room 302",
        capacity: 60,
        targetDepartments: ["School of Computing & Data Sciences", "School of Technology Management"],
        minSemester: 1,
        maxSemester: 8,
        tags: ["react", "web", "frontend", "javascript"],
        registeredUserIds: ["user-001", "user-004"],
        status: "published"
    },
    {
        id: "event-002",
        clubId: "club-002",
        title: "Cloud Infrastructure with AWS 101",
        category: "Workshop",
        description: "Introduction to cloud compute, VPC networking, and serverless deployment workflows.",
        startAt: "2026-12-14T10:00:00",
        venue: "Edison Auditorium A",
        capacity: 80,
        targetDepartments: ["School of Computing & Data Sciences", "Electrical & Computer Engineering (ECE)"],
        minSemester: 2,
        maxSemester: 8,
        tags: ["aws", "cloud", "devops"],
        registeredUserIds: ["user-001"],
        status: "published"
    },
    {
        id: "event-003",
        clubId: "club-003",
        title: "Campus Spring Defense CTF Round",
        category: "Competition",
        description: "Team-based capture-the-flag challenge focused on network defense and web security.",
        startAt: "2026-12-18T16:00:00",
        venue: "Cyber Range Lab 1",
        capacity: 40,
        targetDepartments: ["School of Computing & Data Sciences"],
        minSemester: 3,
        maxSemester: 8,
        tags: ["security", "ctf", "network"],
        registeredUserIds: ["user-004"],
        status: "published"
    },
    {
        id: "event-004",
        clubId: "club-002",
        title: "LLM Fine-Tuning Sprint",
        category: "Workshop",
        description: "Practical evaluation and prompt engineering workshop for applied AI student teams.",
        startAt: "2026-12-22T10:00:00",
        venue: "Innovation Lab 204",
        capacity: 50,
        targetDepartments: ["School of Computing & Data Sciences"],
        minSemester: 3,
        maxSemester: 8,
        tags: ["ai", "ml", "llm", "python"],
        registeredUserIds: ["user-002"],
        status: "published"
    }
];

export const SEED_PROPOSALS = [
    {
        id: "proposal-001",
        clubId: "club-002",
        submittedBy: "user-002",
        title: "Annual AI & Data Ethics Symposium",
        description: "Full-day student research showcase and faculty panel on responsible computing.",
        proposedDate: "2027-01-15T09:30:00",
        venue: "Main Engineering Auditorium",
        estimatedCapacity: 120,
        status: "pending",
        submittedAt: "2026-11-20T11:00:00",
        reviewedBy: null,
        reviewNote: ""
    },
    {
        id: "proposal-002",
        clubId: "club-001",
        submittedBy: "user-001",
        title: "TypeScript & Testing Bootcamp",
        description: "Weekend hands-on bootcamp on unit testing and browser debugging.",
        proposedDate: "2027-01-22T14:00:00",
        venue: "Computer Lab 2",
        estimatedCapacity: 45,
        status: "pending",
        submittedAt: "2026-11-24T15:15:00",
        reviewedBy: null,
        reviewNote: ""
    }
];

export const SEED_ANNOUNCEMENTS = [
    {
        id: "ann-001",
        title: "Fall 2026 Club Charter Renewal Window Open",
        body: "All student chapters must submit updated officer rosters and semester budgets before December 15.",
        authorId: "user-003",
        scope: "campus",
        clubId: null,
        status: "published",
        publishedAt: "2026-11-18T09:00:00"
    },
    {
        id: "ann-002",
        title: "Workshop Attendance & Co-Curricular Credit Sync",
        body: "Confirmed attendance at technical workshops is automatically recorded in your Student Affairs transcript.",
        authorId: "user-002",
        scope: "club",
        clubId: "club-002",
        status: "published",
        publishedAt: "2026-11-22T13:30:00"
    }
];

export const SEED_MEMBERSHIP_REQUESTS = [
    {
        id: "req-001",
        clubId: "club-002",
        userId: "user-004",
        note: "Interested in attending the LLM Fine-Tuning Sprint and contributing to projects.",
        status: "pending",
        requestedAt: "2026-11-24T10:00:00"
    },
    {
        id: "req-002",
        clubId: "club-002",
        userId: "user-005",
        note: "Exploring edge AI and computer vision integration with robotics.",
        status: "pending",
        requestedAt: "2026-11-25T16:40:00"
    }
];

/**
 * Populate initial localStorage collections once if they do not exist yet.
 */
export function ensureSeedData() {
    if (!isKeyMissing(STORAGE_KEYS.SEEDED_VERSION)) {
        return;
    }

    const seedCollections = [
        [STORAGE_KEYS.USERS, SEED_USERS],
        [STORAGE_KEYS.CLUBS, SEED_CLUBS],
        [STORAGE_KEYS.EVENTS, SEED_EVENTS],
        [STORAGE_KEYS.PROPOSALS, SEED_PROPOSALS],
        [STORAGE_KEYS.ANNOUNCEMENTS, SEED_ANNOUNCEMENTS],
        [STORAGE_KEYS.MEMBERSHIP_REQUESTS, SEED_MEMBERSHIP_REQUESTS]
    ];
    let savedAllCollections = true;

    seedCollections.forEach(([key, seedRecords]) => {
        if (isKeyMissing(key) && !writeJSON(key, seedRecords)) {
            savedAllCollections = false;
        }
    });

    if (savedAllCollections) {
        writeJSON(STORAGE_KEYS.SEEDED_VERSION, 1);
    }
}

/**
 * Reset all CampusOS demo data back to the initial seed state.
 */
export function resetSeedData() {
    const resetResults = [
        writeJSON(STORAGE_KEYS.USERS, SEED_USERS),
        writeJSON(STORAGE_KEYS.CLUBS, SEED_CLUBS),
        writeJSON(STORAGE_KEYS.EVENTS, SEED_EVENTS),
        writeJSON(STORAGE_KEYS.PROPOSALS, SEED_PROPOSALS),
        writeJSON(STORAGE_KEYS.ANNOUNCEMENTS, SEED_ANNOUNCEMENTS),
        writeJSON(STORAGE_KEYS.MEMBERSHIP_REQUESTS, SEED_MEMBERSHIP_REQUESTS),
        writeJSON(STORAGE_KEYS.SEEDED_VERSION, 1)
    ];

    for (const saved of resetResults) {
        if (!saved) return false;
    }

    return true;
}
