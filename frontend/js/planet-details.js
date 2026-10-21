const params = new URLSearchParams(window.location.search);
const planetName = params.get("planet");

fetch(`/api/planets/${planetName}`)
    .then(response => {
        if (!response.ok) {
            throw new Error("Planet data not found");
        }

        return response.json();
    })
    .then(data => {

        // ===============================
        // SHOW PLANET DETAILS
        // ===============================

        document.getElementById("planet-name").textContent =
            data.name;

        const imageMap = {
    earth: "/assets/images/earth.png",
    mars: "/assets/images/mars.png",
    jupiter: "/assets/images/jupiter.png",
    moon: "/assets/images/moon.jpg"
};

document.getElementById("planet-image").src =
    imageMap[data.name.toLowerCase()];
        document.getElementById("planet-description").textContent =
            data.description;

        document.getElementById("planet-distance").textContent =
            data.distance;

        document.getElementById("planet-diameter").textContent =
            data.diameter;

        document.getElementById("planet-moons").textContent =
            data.moons;

        document.getElementById("planet-temperature").textContent =
            data.temperature;


        // ===============================
        // ADD PLANET TO EXPLORATION HISTORY
        // ===============================

        addExploration(data.name, "Planet");

    })
    .catch(error => {
        console.error("Error loading planet:", error);
    });


// ===============================
// ADD EXPLORATION TO HISTORY
// ===============================

async function addExploration(name, type) {

    const user = JSON.parse(
        localStorage.getItem("cosmoxUser")
    );

    const token =
        localStorage.getItem("cosmoxToken");

    // User is not logged in
    if (!user || !token) {
        console.log("User not logged in. History not saved.");
        return;
    }


    // ===============================
    // SAVE TO BACKEND
    // ===============================

    try {

        const response = await fetch("/api/explorations", {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },

            body: JSON.stringify({

                name: name,

                type: type

            })

        });


        if (!response.ok) {
            throw new Error("Failed to save exploration");
        }


        const result = await response.json();

        console.log(
            `${name} added to exploration history`,
            result
        );


        // ===============================
        // ALSO UPDATE LOCAL STORAGE
        // ===============================

        if (!user.explorationHistory) {
            user.explorationHistory = [];
        }


        const alreadyExists =
            user.explorationHistory.some(item => {

                if (typeof item === "string") {
                    return (
                        item.toLowerCase() ===
                        name.toLowerCase()
                    );
                }

                return (
                    item.name?.toLowerCase() ===
                    name.toLowerCase()
                );
            });


        if (!alreadyExists) {

            user.explorationHistory.push({

                name: name,

                type: type,

                date: new Date().toLocaleString()

            });

        }


        localStorage.setItem(
            "cosmoxUser",
            JSON.stringify(user)
        );


    } catch (error) {

        console.error(
            "Exploration history error:",
            error
        );

    }

}