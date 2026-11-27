import { loginWithEmail, getDashboardUrlForRole, DEMO_PASSWORD } from "../core/auth.js";
import { showFeedbackBanner, wireUnavailableFeatures } from "../components/notifications.js";
import { isValidEmail } from "../utils/validation.js";

document.addEventListener("DOMContentLoaded", () => {
    wireUnavailableFeatures();
    const loginForm = document.getElementById("loginForm");
    const emailInput = document.getElementById("campus-email");
    const passwordInput = document.getElementById("campus-password");
    const toggleBtn = document.getElementById("togglePasswordBtn");
    const passwordIcon = document.getElementById("passwordIcon");

    if (toggleBtn && passwordInput && passwordIcon) {
        toggleBtn.addEventListener("click", () => {
            const isPassword = passwordInput.getAttribute("type") === "password";
            passwordInput.setAttribute("type", isPassword ? "text" : "password");
            passwordIcon.textContent = isPassword ? "visibility_off" : "visibility";
        });
    }

    if (!loginForm || !emailInput) return;

    let feedbackBox = document.getElementById("loginFeedback");
    if (!feedbackBox) {
        feedbackBox = document.createElement("div");
        feedbackBox.id = "loginFeedback";
        feedbackBox.className = "d-none";
        loginForm.prepend(feedbackBox);
    }

    loginForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const email = emailInput.value.trim();
        if (!isValidEmail(email)) {
            showFeedbackBanner(feedbackBox, "Please enter a valid institutional email address.", "error");
            return;
        }

        const result = loginWithEmail(email, passwordInput?.value || "");
        if (!result.ok) {
            showFeedbackBanner(feedbackBox, result.error, "error");
            return;
        }

        window.location.href = getDashboardUrlForRole(result.user.role, "../");
    });

    document.querySelectorAll("[data-demo-email]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const demoEmail = btn.dataset.demoEmail;
            emailInput.value = demoEmail;
            const result = loginWithEmail(demoEmail, DEMO_PASSWORD);
            if (result.ok) {
                window.location.href = getDashboardUrlForRole(result.user.role, "../");
            } else {
                showFeedbackBanner(feedbackBox, result.error, "error");
            }
        });
    });
});
