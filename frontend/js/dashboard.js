// ===============================
// FORCE RELOAD ON BACK NAVIGATION
// ===============================
// Browsers can restore this page from cache (bfcache) when the
// user hits Back, skipping the fetch below entirely. This forces
// a fresh reload so exploration history is always up to date.

window.addEventListener("pageshow", function (event) {

    if (event.persisted) {
        window.location.reload();
    }

});
// ===============================
// CosmoX Explorer Dashboard
// ===============================

document.addEventListener("DOMContentLoaded", async () => {

    // ===============================
    // CHECK LOGGED-IN USER
    // ===============================

    const storedUser =
        localStorage.getItem("cosmoxUser");

    const token =
        localStorage.getItem("cosmoxToken");


    if (!storedUser || !token) {

        window.location.href = "login.html";

        return;

    }


    let user;


    try {

        user =
            JSON.parse(storedUser);

    } catch (error) {

        console.error(
            "Invalid user session:",
            error
        );

        localStorage.removeItem(
            "cosmoxUser"
        );

        localStorage.removeItem(
            "cosmoxToken"
        );

        window.location.href =
            "login.html";

        return;

    }


    // ===============================
    // CHECK USER ID
    // ===============================

    if (!user.id) {

        console.error(
            "User ID not found."
        );

        localStorage.removeItem(
            "cosmoxUser"
        );

        localStorage.removeItem(
            "cosmoxToken"
        );

        window.location.href =
            "login.html";

        return;

    }


    // ===============================
    // LOAD FRESH USER DATA
    // ===============================

    try {

        const response =
            await fetch(
                `/api/users/${user.id}`,
                {
                    headers: {
                        "Authorization":
                            "Bearer " + token
                    }
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            // Session expired or invalid token
            if (response.status === 401) {

                localStorage.removeItem(
                    "cosmoxUser"
                );

                localStorage.removeItem(
                    "cosmoxToken"
                );

                window.location.href =
                    "login.html";

                return;

            }

            throw new Error(
                data.message ||
                "Unable to load user profile."
            );

        }


        // Get latest user information
        user = data.user;


        // Sync latest data with localStorage

        localStorage.setItem(

            "cosmoxUser",

            JSON.stringify(user)

        );


    } catch (error) {

        console.error(
            "Profile loading error:",
            error
        );

        // Keep using existing localStorage data
        console.log(
            "Using cached user data."
        );

    }


    // ===============================
    // USER INFORMATION
    // ===============================

    const userName =
        document.getElementById("userName");


    if (userName) {

        userName.textContent =
            user.name || "Explorer";

    }


    const explorerLevel =
        document.getElementById(
            "explorerLevel"
        );


    if (explorerLevel) {

        explorerLevel.textContent =
            user.explorerLevel ||
            "Space Beginner";

    }


    // ===============================
    // PREPARE EXPLORATION HISTORY
    // ===============================

    const history =
        user.explorationHistory || [];


    // Remove duplicate explorations

    const uniqueHistory = [];


    history.forEach(item => {

        let name;


        if (typeof item === "string") {

            name = item;

        } else {

            name =

                item.planet ||

                item.mission ||

                item.name ||

                item.title ||

                "Unknown";

        }


        const exists =
            uniqueHistory.some(existing => {

                let existingName;


                if (
                    typeof existing ===
                    "string"
                ) {

                    existingName =
                        existing;

                } else {

                    existingName =

                        existing.planet ||

                        existing.mission ||

                        existing.name ||

                        existing.title ||

                        "Unknown";

                }


                return (

                    String(existingName)
                        .toLowerCase()
                        .trim()

                    ===

                    String(name)
                        .toLowerCase()
                        .trim()

                );

            });


        if (!exists) {

            uniqueHistory.push(item);

        }

    });


    // ===============================
    // USER STATISTICS
    // ===============================

    const favoritePlanets =
        document.getElementById(
            "favoritePlanets"
        );


    if (favoritePlanets) {

        favoritePlanets.textContent =

            user.favorites
                ?.planets
                ?.length || 0;

    }


    const favoriteMissions =
        document.getElementById(
            "favoriteMissions"
        );


    if (favoriteMissions) {

        favoriteMissions.textContent =

            user.favorites
                ?.missions
                ?.length || 0;

    }
    
    
    const favoriteGallery =
    document.getElementById(
        "favoriteGallery"
    );


if (favoriteGallery) {

    favoriteGallery.textContent =

        user.favorites
            ?.gallery
            ?.length || 0;

}


    const explorationCount =
        document.getElementById(
            "explorationCount"
        );


    if (explorationCount) {

        explorationCount.textContent =
            uniqueHistory.length;

    }


    const quizScore =
        document.getElementById(
            "quizScore"
        );


    if (quizScore) {

        quizScore.textContent =
            user.quizScore || 0;

    }


    // ===============================
    // DISPLAY EXPLORATION HISTORY
    // ===============================

    const historyBox =
        document.getElementById(
            "explorationHistory"
        );


    if (historyBox) {

        if (uniqueHistory.length > 0) {

            historyBox.innerHTML =
                uniqueHistory
                    .map(item => {

                        let name;

                        let type =
                            "Planet";

                        let date =
                            "Previously explored";


                        if (
                            typeof item ===
                            "string"
                        ) {

                            name = item;

                        } else {

                            name =

                                item.planet ||

                                item.mission ||

                                item.name ||

                                item.title ||

                                "Unknown";


                            type =
                                item.type ||
                                "Planet";


                            if (item.date) {

                                date =
                                    item.date;

                            }

                        }


                        const icon =

                            type
                                .toLowerCase()
                                === "mission"

                                ? "🚀"

                                : "🪐";


                        return `

                            <div class="history-card">

                                <div class="exploration-icon">

                                    ${icon}

                                </div>


                                <div class="exploration-info">

                                    <h3>
                                        ${name}
                                    </h3>


                                    <p class="exploration-type">

                                        ${type}

                                    </p>


                                    <p class="exploration-date">

                                        📅 ${date}

                                    </p>

                                </div>

                            </div>

                        `;

                    })

                    .join("");

        } else {

            historyBox.innerHTML = `

                <p class="no-exploration">

                    🌌 No explorations yet.
                    Start exploring CosmoX!

                </p>

            `;

        }

    }


    // ===============================
    // SPACE QUIZ
    // ===============================

    const quizButton =
        document.getElementById(
            "quizButton"
        );


    if (quizButton) {

        quizButton.addEventListener(
            "click",
            () => {

                window.location.href =
                    "quiz.html";

            }
        );

    }


    // ===============================
    // LOGOUT FUNCTION
    // ===============================

    function logout() {

        localStorage.removeItem(
            "cosmoxUser"
        );

        localStorage.removeItem(
            "cosmoxToken"
        );


        window.location.href =
            "login.html";

    }


    const logoutButton =
        document.getElementById(
            "logoutButton"
        );


    if (logoutButton) {

        logoutButton.addEventListener(
            "click",
            logout
        );

    }


    const logoutBtn =
        document.getElementById(
            "logoutBtn"
        );
// ===============================
// EXPLORER PROGRESS BAR
// ===============================

const progressFill = document.getElementById("progressFill");
const progressPercent = document.getElementById("progressPercent");

if (progressFill && progressPercent) {

    const level = user.explorerLevel || "Space Beginner";

    let progress = 25;

    if (level === "Space Explorer") {
        progress = 50;
    }
    else if (level === "Space Expert") {
        progress = 75;
    }
    else if (level === "Cosmic Master") {
        progress = 100;
    }

    progressFill.style.width = `${progress}%`;
    progressPercent.textContent = `${progress}%`;
}

    if (logoutBtn) {

        logoutBtn.addEventListener(
            "click",
            logout
        );

    }
// ===============================
// EDIT PROFILE
// ===============================

const editProfileBtn =
    document.getElementById("editProfileBtn");

const editProfileModal =
    document.getElementById("editProfileModal");

const closeEditProfile =
    document.getElementById("closeEditProfile");

const editProfileForm =
    document.getElementById("editProfileForm");

const editProfileMessage =
    document.getElementById("editProfileMessage");


if (editProfileBtn && editProfileModal) {

    editProfileBtn.addEventListener("click", function () {

        document.getElementById("editName").value =
            user.name || "";

        document.getElementById("editEmail").value =
            user.email || "";

        editProfileModal.style.display = "flex";

    });

}


if (closeEditProfile && editProfileModal) {

    closeEditProfile.addEventListener("click", function () {

        editProfileModal.style.display = "none";

    });

}


if (editProfileForm) {

    editProfileForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            const newName =
                document.getElementById("editName").value.trim();

            const newEmail =
                document.getElementById("editEmail").value.trim();

            editProfileMessage.textContent = "Saving...";

            try {

                const response = await fetch(
                    "/api/users/update",
                    {
                        method: "PUT",

                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": "Bearer " + token
                        },

                        body: JSON.stringify({
                            name: newName,
                            email: newEmail
                        })
                    }
                );

                const data = await response.json();

                if (response.ok) {

                    editProfileMessage.textContent =
                        "Profile updated successfully!";

                    // Update localStorage
                    user.name = data.user.name;
                    user.email = data.user.email;

                    localStorage.setItem(
                        "cosmoxUser",
                        JSON.stringify(user)
                    );

                    // Update displayed name
                    if (userName) {
                        userName.textContent = user.name;
                    }

                    setTimeout(function () {

                        editProfileModal.style.display = "none";
                        editProfileMessage.textContent = "";

                    }, 1200);

                } else {

                    editProfileMessage.textContent =
                        data.message || "Unable to update profile.";

                }

            } catch (error) {

                console.error("Profile update error:", error);

                editProfileMessage.textContent =
                    "Unable to connect to CosmoX server.";

            }

        }
    );

}

});