/**
 * Academic tracks and workshop topic tags used by the rule-based
 * recommendation service.
 */

export const ACADEMIC_DEPARTMENTS = [
    "School of Computing & Data Sciences",
    "Electrical & Computer Engineering (ECE)",
    "Biomedical Engineering & Biotech",
    "Mechanical & Aerospace Engineering",
    "Liberal Arts, Humanities & Debate",
    "School of Technology Management"
];

export const WORKSHOP_TOPICS = [
    {
        id: "topic-web",
        label: "Frontend & Web Engineering",
        tags: ["react", "web", "frontend", "javascript", "ui"]
    },
    {
        id: "topic-ai",
        label: "AI & Machine Learning",
        tags: ["ai", "ml", "llm", "python", "data"]
    },
    {
        id: "topic-cloud",
        label: "Cloud & Distributed Systems",
        tags: ["aws", "cloud", "docker", "devops", "backend"]
    },
    {
        id: "topic-security",
        label: "Cybersecurity & Forensics",
        tags: ["security", "ctf", "network", "zero-trust"]
    },
    {
        id: "topic-robotics",
        label: "Robotics & Embedded IoT",
        tags: ["robotics", "iot", "embedded", "hardware"]
    }
];
