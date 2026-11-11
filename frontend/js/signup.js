// ===============================
// CosmoX Signup
// ===============================

const signupForm = document.getElementById("signupForm");

signupForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const message = document.getElementById("signupMessage");


    // Check passwords
    if (password !== confirmPassword) {

        message.textContent = "Passwords do not match.";
        return;

    }


    message.textContent = "Creating your Explorer account...";


    try {

        const response = await fetch("/api/signup", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name,
                email,
                password
            })

        });


        const data = await response.json();


        if (!response.ok) {

            message.textContent =
                data.message || "Signup failed.";

            return;

        }


        message.textContent =
            "Account created successfully! 🚀";


        setTimeout(() => {

            window.location.href = "login.html";

        }, 1000);


    } catch (error) {

        console.error(error);

        message.textContent =
            "Unable to connect to CosmoX server.";

    }

});