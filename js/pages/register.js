import { registerStudent } from "../core/auth.js";
import { showFeedbackBanner, wireUnavailableFeatures } from "../components/notifications.js";
import { isInstitutionalEmail, isNonEmpty } from "../utils/validation.js";
import { WORKSHOP_TOPICS } from "../data/workshopTopics.js";

document.addEventListener("DOMContentLoaded", () => {
    wireUnavailableFeatures();
    const form = document.getElementById("registrationForm");
    const emailInput = document.getElementById("studentEmail");
    const emailChip = document.getElementById("emailValidationChip");
    const trackInput = document.getElementById("track");

    if (emailInput && emailChip) {
        emailInput.addEventListener("input", () => {
            if (isInstitutionalEmail(emailInput.value)) {
                emailChip.classList.remove("d-none");
                emailChip.classList.add("d-inline-flex");
            } else {
                emailChip.classList.add("d-none");
                emailChip.classList.remove("d-inline-flex");
            }
        });
    }

    document.querySelectorAll(".skill-card input[name='skillLevel']").forEach((radio) => {
        radio.addEventListener("change", () => {
            document.querySelectorAll(".skill-card").forEach((card) => {
                card.classList.remove("selected");
            });
            if (radio.checked) {
                radio.closest(".skill-card")?.classList.add("selected");
            }
        });
    });

    if (!form) return;

    let feedbackBox = document.getElementById("registerFeedback");
    if (!feedbackBox) {
        feedbackBox = document.createElement("div");
        feedbackBox.id = "registerFeedback";
        feedbackBox.className = "d-none";
        form.prepend(feedbackBox);
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = document.getElementById("fullName")?.value || "";
        const email = emailInput?.value || "";
        const studentId = document.getElementById("studentId")?.value || "";
        const departmentInput = document.getElementById("department");
        const department = departmentInput && departmentInput.selectedIndex > 0
            ? departmentInput.options[departmentInput.selectedIndex].textContent.trim()
            : "";
        const standing = document.getElementById("standing")?.value || "sem1";
        const semester = Number(standing.replace("sem", "")) || 1;
        const skillLevel = document.querySelector("input[name='skillLevel']:checked")?.value || "beginner";
        const selectedTrack = trackInput?.value || "";
        const topic = WORKSHOP_TOPICS.find((item) => item.id === selectedTrack);
        const gpa = document.getElementById("gpa")?.value || "";

        if (!isNonEmpty(name) || !isInstitutionalEmail(email) || !isNonEmpty(studentId)) {
            showFeedbackBanner(feedbackBox, "Please provide a valid name, @campus.edu email, and Student ID.", "error");
            return;
        }

        if (!topic) {
            showFeedbackBanner(feedbackBox, "Please choose an academic workshop track.", "error");
            return;
        }

        const result = registerStudent({
            name,
            email,
            studentId,
            department,
            semester,
            skillLevel,
            academicTrack: topic.id,
            interests: topic.tags,
            gpa
        });

        if (!result.ok) {
            showFeedbackBanner(feedbackBox, result.error, "error");
            return;
        }

        const toast = document.getElementById("successToast");
        if (toast) {
            toast.classList.remove("d-none");
        }
        setTimeout(() => {
            window.location.href = "../student/dashboard.html";
        }, 800);
    });
});
