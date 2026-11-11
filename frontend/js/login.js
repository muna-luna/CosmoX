// ===============================
// CosmoX Login Page
// ===============================

const loginForm = document.getElementById("loginForm");

const passwordInput = document.getElementById("loginPassword");
const togglePassword = document.getElementById("togglePassword");


// Show / Hide Password
togglePassword.addEventListener("click", function () {

    if (passwordInput.type === "password") {

        passwordInput.type = "text";
        togglePassword.textContent = "🙈";

    } else {

        passwordInput.type = "password";
        togglePassword.textContent = "👁️";

    }

});


// Login Form
loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email =
        document.getElementById("loginEmail").value.trim();

    const password =
        document.getElementById("loginPassword").value;

    const rememberMe =
        document.getElementById("rememberMe").checked;

    const message =
        document.getElementById("loginMessage");


    message.textContent = "Connecting to CosmoX...";


    try {

        const response = await fetch("/api/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email,
                password,
                rememberMe
            })

        });


        const data = await response.json();


        if (!response.ok) {

            message.textContent =
                data.message || "Login failed.";

            return;
        }


        // Save logged-in user
        localStorage.setItem(
            "cosmoxUser",
            JSON.stringify(data.user)
        );

        // Save JWT token (needed for all protected requests)
        localStorage.setItem(
            "cosmoxToken",
            data.token
        );


        message.textContent =
            "Login successful! 🚀";


        // Go to Explorer Dashboard
        setTimeout(() => {

            window.location.href =
                "dashboard.html";

        }, 800);


    } catch (error) {

        console.error(error);

        message.textContent =
            "Unable to connect to CosmoX server.";

    }

});


// ===============================
// FORGOT PASSWORD
// ===============================

const forgotPasswordLink =
    document.getElementById("forgotPassword");

const loginMessage =
    document.getElementById("loginMessage");


if (forgotPasswordLink) {

    forgotPasswordLink.addEventListener(
        "click",
        async function (event) {

            event.preventDefault();

            const email = window.prompt(
                "Enter your account email to receive a password reset link:"
            );

            // User cancelled or left it empty
            if (!email || !email.trim()) {
                return;
            }

            loginMessage.textContent =
                "Sending reset link...";

            try {

                const response = await fetch(
                    "/api/forgot-password",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            email: email.trim()
                        })

                    }
                );

                const data = await response.json();

                loginMessage.textContent =
                    data.message ||
                    "If an account exists with this email, a reset link has been sent.";

            } catch (error) {

                console.error(
                    "Forgot password error:",
                    error
                );

                loginMessage.textContent =
                    "Unable to connect to CosmoX server.";

            }

        }
    );

}