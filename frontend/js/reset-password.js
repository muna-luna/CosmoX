// ===============================
// GET TOKEN FROM URL
// ===============================

const params = new URLSearchParams(window.location.search);
const resetToken = params.get("token");

const resetForm = document.getElementById("resetPasswordForm");
const resetMessage = document.getElementById("resetMessage");


if (!resetToken) {

    resetMessage.textContent =
        "Invalid or missing reset link. Please request a new one from the login page.";

    if (resetForm) {
        resetForm.style.display = "none";
    }

}


// ===============================
// TOGGLE PASSWORD VISIBILITY
// ===============================

const newPasswordInput =
    document.getElementById("newPassword");

const toggleNewPassword =
    document.getElementById("toggleNewPassword");

if (toggleNewPassword && newPasswordInput) {

    toggleNewPassword.addEventListener("click", function () {

        newPasswordInput.type =
            newPasswordInput.type === "password"
                ? "text"
                : "password";

    });

}


const confirmPasswordInput =
    document.getElementById("confirmPassword");

const toggleConfirmPassword =
    document.getElementById("toggleConfirmPassword");

if (toggleConfirmPassword && confirmPasswordInput) {

    toggleConfirmPassword.addEventListener("click", function () {

        confirmPasswordInput.type =
            confirmPasswordInput.type === "password"
                ? "text"
                : "password";

    });

}


// ===============================
// SUBMIT NEW PASSWORD
// ===============================

if (resetForm) {

    resetForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            const newPassword =
                newPasswordInput.value.trim();

            const confirmPassword =
                confirmPasswordInput.value.trim();

            if (newPassword.length < 6) {

                resetMessage.textContent =
                    "Password must be at least 6 characters.";

                return;

            }

            if (newPassword !== confirmPassword) {

                resetMessage.textContent =
                    "Passwords do not match.";

                return;

            }

            resetMessage.textContent =
                "Resetting your password...";

            try {

                const response = await fetch(
                    "/api/reset-password",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({

                            token: resetToken,
                            newPassword: newPassword

                        })

                    }
                );

                const data = await response.json();

                if (response.ok) {

                    resetMessage.textContent =
                        "Password reset successfully! Redirecting to login...";

                    setTimeout(function () {

                        window.location.href = "login.html";

                    }, 2000);

                } else {

                    resetMessage.textContent =
                        data.message ||
                        "Unable to reset password.";

                }

            } catch (error) {

                console.error(
                    "Reset password error:",
                    error
                );

                resetMessage.textContent =
                    "Unable to connect to COSMOX server.";

            }

        }
    );

}