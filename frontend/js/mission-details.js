const params = new URLSearchParams(window.location.search);
const missionName = params.get("mission");

const imageMap = {
    apollo: "/assets/images/apollo11.jpg",
    artemis: "/assets/images/artemis.jpg",
    mars: "/assets/images/mars-rover.jpg"
};

if (missionName) {

    fetch(`/api/missions/${missionName}`)
        .then(response => {

            if (!response.ok) {
                throw new Error("Mission not found");
            }

            return response.json();
        })

        .then(mission => {

            // ===============================
            // SHOW MISSION DETAILS
            // ===============================

            document.getElementById("mission-name").textContent =
                mission.name;

            document.getElementById("mission-description").textContent =
                mission.description;

            document.getElementById("mission-date").textContent =
                mission.year;

            document.getElementById("mission-destination").textContent =
                mission.destination;

            document.getElementById("mission-agency").textContent =
                mission.agency;

            document.getElementById("mission-type").textContent =
                mission.crew;

            document.getElementById("mission-objectives").textContent =
                mission.objective;

            document.getElementById("mission-achievements").innerHTML =
                "<ul>" +
                mission.achievements
                    .map(item => `<li>${item}</li>`)
                    .join("") +
                "</ul>";


            // ===============================
            // MISSION IMAGE
            // ===============================

            const missionImage =
                document.getElementById("mission-image");

            missionImage.src = imageMap[missionName];
            missionImage.alt = mission.name;


            // ===============================
            // ADD TO EXPLORATION HISTORY
            // ===============================

            addExploration(mission.name, "Mission");

        })

        .catch(error => {

            console.error(error);

            document.getElementById("mission-name").textContent =
                "Mission Not Found";

        });
}


// ===============================
// ADD EXPLORATION TO HISTORY
// ===============================
// FIXED: this used to only write to localStorage, so it never
// reached MongoDB. Dashboard.js re-fetches the user from the
// backend on every load and overwrites localStorage with that
// server data — so a mission that was only saved locally would
// always get wiped out and never show up. Now this calls the
// same "/api/explorations" backend route that script.js uses for
// planets, so missions are actually persisted in MongoDB too.

async function addExploration(name, type) {

    const user = JSON.parse(
        localStorage.getItem("cosmoxUser")
    );

    const token =
        localStorage.getItem("cosmoxToken");

    // User is not logged in
    if (!user || !user.id || !token) {
        return;
    }

    try {

        const response = await fetch(
            "/api/explorations",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },

                body: JSON.stringify({
                    type: type.toLowerCase(),
                    name: name
                })
            }
        );

        const data = await response.json();

        if (response.ok) {

            // Keep localStorage in sync with what the
            // server actually saved
            user.explorationHistory =
                data.history || user.explorationHistory || [];

            localStorage.setItem(
                "cosmoxUser",
                JSON.stringify(user)
            );

            console.log("Mission exploration saved:", name);

        } else {

            console.error(
                "Mission exploration save failed:",
                data.message
            );

        }

    } catch (error) {

        console.error(
            "Could not save mission exploration:",
            error
        );

    }

}