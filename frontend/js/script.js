// ===============================
// COSMOX - Main JavaScript
// ===============================

// Toast notification (alert-এর বদলে)
(function () {
  const style = document.createElement("style");
  style.textContent = `
    #toast-container {
      position: fixed; top: 20px; right: 20px;
      z-index: 99999; display: flex;
      flex-direction: column; gap: 10px;
    }
    .toast {
      background: rgba(20, 20, 40, 0.95);
      color: #fff; padding: 14px 20px;
      border-radius: 10px; border-left: 4px solid #4da3ff;
      box-shadow: 0 4px 15px rgba(0,0,0,0.4);
      max-width: 300px; font-size: 15px;
      opacity: 0; transform: translateX(40px);
      transition: all 0.3s ease;
    }
    .toast.show { opacity: 1; transform: translateX(0); }
    @media (max-width: 480px) {
      #toast-container { left: 10px; right: 10px; top: 10px; }
      .toast { max-width: 100%; }
    }
  `;
  document.head.appendChild(style);

  const container = document.createElement("div");
  container.id = "toast-container";
  document.body.appendChild(container);

  window.showToast = function (message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.classList.add("show"), 10);
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  };

  // সব alert() এখন toast হয়ে যাবে
  window.alert = function (message) {
    window.showToast(message);
  };
})();


// ===============================
// Hero Buttons
// ===============================

const heroButtons = document.querySelectorAll(".hero button");
const planetsSection = document.querySelector(".planets");
const aboutSection = document.querySelector("#about");

// Explore Universe Button
if (heroButtons[0] && planetsSection) {

    heroButtons[0].addEventListener("click", function () {

        planetsSection.scrollIntoView({
            behavior: "smooth"
        });

    });

}


// Learn More Button
if (heroButtons[1] && aboutSection) {

    heroButtons[1].addEventListener("click", function () {

        aboutSection.scrollIntoView({
            behavior: "smooth"
        });

    });

}


// ===============================
// Scroll Animation
// ===============================

const hiddenElements = document.querySelectorAll(
    ".about, .planets, .missions, .gallery, .contact"
);

if ("IntersectionObserver" in window) {

    const observer = new IntersectionObserver(
        (entries) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("show");

                }

            });

        },
        {
            threshold: 0.15
        }
    );


    hiddenElements.forEach((element) => {

        element.classList.add("hidden");

        observer.observe(element);

    });

} else {

    // Fallback for older browsers
    hiddenElements.forEach((element) => {

        element.classList.add("show");

    });

}


// ===============================
// Back To Top Button
// ===============================

const topBtn = document.getElementById("topBtn");

if (topBtn) {

    // Initially hidden
    topBtn.style.display = "none";


    window.addEventListener("scroll", function () {

        if (window.scrollY > 300) {

            topBtn.style.display = "block";

        } else {

            topBtn.style.display = "none";

        }

    });


    topBtn.addEventListener("click", function () {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

}


// ===============================
// Open Planet Details
// ===============================
// NOTE (fixed): removed the fetch("/api/explorations") call that used
// to run here. It was saving the exploration a SECOND time on top of
// the "AUTO SAVE EXPLORATION HISTORY" block below (which runs when
// planet-details.html loads). That caused duplicate history entries
// and inconsistent localStorage state. Now this function only checks
// login and redirects — the actual save happens once, on the details
// page itself.

function openPlanet(planet) {

    const user = JSON.parse(
        localStorage.getItem("cosmoxUser")
    );


    // User is not logged in
    if (!user || !user.id) {

        window.location.href = "login.html";

        return;

    }


    // Open Planet Details Page
    // (exploration is saved automatically once that page loads)
    window.location.href =
        `planet-details.html?planet=${encodeURIComponent(planet)}`;

}


// ===============================
// Open Mission Details
// ===============================
// NOTE (fixed): same duplicate-save issue as openPlanet(), fixed the
// same way.

function openMission(mission) {

    const user = JSON.parse(
        localStorage.getItem("cosmoxUser")
    );


    // User is not logged in
    if (!user || !user.id) {

        window.location.href = "login.html";

        return;

    }


    // Open Mission Details Page
    // (exploration is saved automatically once that page loads)
    window.location.href =
        `mission-details.html?mission=${encodeURIComponent(mission)}`;

}


// ===============================
// Contact Form
// ===============================

const contactForm =
    document.getElementById("contactForm");


if (contactForm) {

    contactForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const name =
                document.getElementById("name").value.trim();

            const email =
                document.getElementById("email").value.trim();

            const message =
                document.getElementById("message").value.trim();

            const formMessage =
                document.getElementById("formMessage");


            try {

                const response = await fetch(
                    "/api/contact",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({

                            name: name,
                            email: email,
                            message: message

                        })

                    }
                );


                const data =
                    await response.json();


                if (formMessage) {

                    formMessage.textContent =
                        data.message ||
                        "Message sent successfully.";

                }


                if (response.ok) {

                    contactForm.reset();

                }


            } catch (error) {

                if (formMessage) {

                    formMessage.textContent =
                        "Something went wrong. Please try again.";

                }


                console.error(
                    "Contact form error:",
                    error
                );

            }

        }
    );

}


// ===============================
// Gallery Data
// ===============================

const galleryData = {

    galaxy: {

        title: "Galaxy",

        image: "../assets/images/galaxy.jpg",

        description:
            "A galaxy is a massive system containing stars, planets, gas, dust and dark matter, all held together by gravity.",

        type: "Cosmic System",

        fact:
            "The Milky Way contains hundreds of billions of stars."

    },


    nebula: {

        title: "Nebula",

        image: "../assets/images/nebula.jpg",

        description:
            "A nebula is a huge cloud of gas and dust found in space. Some nebulae are regions where new stars are born.",

        type: "Gas and Dust Cloud",

        fact:
            "Nebulae can span hundreds of light-years."

    },


    moon: {

        title: "Moon",

        image: "../assets/images/moon.jpg",

        description:
            "The Moon is Earth's only natural satellite. Its surface is covered with craters, mountains and ancient lunar plains.",

        type: "Natural Satellite",

        fact:
            "The average distance between Earth and the Moon is about 384,400 km."

    },


    saturn: {

        title: "Saturn",

        image: "../assets/images/saturn.jpg",

        description:
            "Saturn is the sixth planet from the Sun and is famous for its beautiful system of icy rings.",

        type: "Gas Giant",

        fact:
            "Saturn has one of the most spectacular ring systems in our Solar System."

    },


    astronaut: {

        title: "Astronaut",

        image: "../assets/images/astronaut.jpg",

        description:
            "Astronauts are specially trained people who travel into space to conduct scientific research and explore beyond Earth.",

        type: "Human Space Exploration",

        fact:
            "Astronauts can work in microgravity aboard spacecraft and space stations."

    },


    earth: {

        title: "Earth from Space",

        image: "../assets/images/earth-space.jpg",

        description:
            "Earth is the only known planet to support life. Its atmosphere, oceans and magnetic field help make it habitable.",

        type: "Terrestrial Planet",

        fact:
            "Earth is the only known world with confirmed life."

    }

};


// ===============================
// Open Gallery
// ===============================

function openGallery(item) {

    const data = galleryData[item];


    if (!data) {

        console.error(
            "Gallery item not found:",
            item
        );

        return;

    }


    const modal =
        document.getElementById("galleryModal");

    const modalImage =
        document.getElementById("galleryModalImage");

    const modalTitle =
        document.getElementById("galleryModalTitle");

    const modalDescription =
        document.getElementById(
            "galleryModalDescription"
        );

    const modalType =
        document.getElementById(
            "galleryModalType"
        );

    const modalFact =
        document.getElementById(
            "galleryModalFact"
        );


    if (!modal) {
        return;
    }


    modal.style.display = "flex";


    if (modalImage) {

        modalImage.src = data.image;

        modalImage.alt = data.title;

    }


    if (modalTitle) {

        modalTitle.textContent =
            data.title;

    }


    if (modalDescription) {

        modalDescription.textContent =
            data.description;

    }


    if (modalType) {

        modalType.textContent =
            data.type;

    }


    if (modalFact) {

        modalFact.textContent =
            data.fact;

    }

}


// ===============================
// Close Gallery
// ===============================

function closeGallery() {

    const modal =
        document.getElementById("galleryModal");


    if (modal) {

        modal.style.display = "none";

    }

}


// ===============================
// Close Gallery When Clicking
// Outside Modal
// ===============================

const galleryModal =
    document.getElementById("galleryModal");


if (galleryModal) {

    galleryModal.addEventListener(
        "click",
        function (event) {

            if (event.target === galleryModal) {

                closeGallery();

            }

        }
    );

}


// ===============================
// Favorite Gallery Item (Add / Remove toggle)
// ===============================

document
    .querySelectorAll(".favorite-gallery-card-btn")
    .forEach((button) => {

        // Set initial button state from localStorage
        const storedUser = JSON.parse(
            localStorage.getItem("cosmoxUser") || "null"
        );

        if (
            storedUser &&
            storedUser.favorites &&
            storedUser.favorites.gallery &&
            storedUser.favorites.gallery.some(
                existing =>
                    existing.toLowerCase() ===
                    button.dataset.gallery.toLowerCase()
            )
        ) {

            button.textContent = "💔 Remove from Favorites";
            button.dataset.favorited = "true";

        }


        button.addEventListener(
            "click",
            async function () {

                // Get logged-in user
                const user = JSON.parse(
                    localStorage.getItem("cosmoxUser")
                );


                // User is not logged in
                if (!user || !user.id) {

                    alert(
                        "Please login to add favorites."
                    );

                    window.location.href =
                        "login.html";

                    return;

                }


                const item =
                    this.dataset.gallery;


                if (!item) {

                    alert(
                        "Gallery item information is missing."
                    );

                    return;

                }


                const token =
                    localStorage.getItem("cosmoxToken");

                const isFavorited =
                    this.dataset.favorited === "true";

                const endpoint =
                    isFavorited
                        ? "/api/favorites/gallery/remove"
                        : "/api/favorites/gallery";


                try {

                    const response =
                        await fetch(
                            endpoint,
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json",
                                    "Authorization":
                                        "Bearer " + token
                                },

                                body: JSON.stringify({

                                    item: item

                                })

                            }
                        );


                    const data =
                        await response.json();


                    if (response.ok) {

                        if (isFavorited) {

                            this.textContent =
                                "❤️ Add to Favorites";

                            this.dataset.favorited = "false";

                        } else {

                            this.textContent =
                                "💔 Remove from Favorites";

                            this.dataset.favorited = "true";

                        }


                        // Update localStorage
                        user.favorites =
                            user.favorites || {};


                        user.favorites.gallery =
                            data.favorites || [];


                        localStorage.setItem(
                            "cosmoxUser",
                            JSON.stringify(user)
                        );


                    } else {

                        alert(
                            data.message ||
                            "Could not update favorite."
                        );

                    }


                } catch (error) {

                    console.error(
                        "Favorite gallery error:",
                        error
                    );


                    alert(
                        "Unable to connect to COSMOX server."
                    );

                }

            }
        );

    });


// ===============================
// Favorite Planet (Add / Remove toggle)
// ===============================

document
    .querySelectorAll(".favorite-btn")
    .forEach((button) => {

        // Set initial button state from localStorage
        const storedUser = JSON.parse(
            localStorage.getItem("cosmoxUser") || "null"
        );

        if (
            storedUser &&
            storedUser.favorites &&
            storedUser.favorites.planets &&
            storedUser.favorites.planets.some(
                existing =>
                    existing.toLowerCase() ===
                    button.dataset.planet.toLowerCase()
            )
        ) {

            button.textContent = "💔 Remove from Favorites";
            button.dataset.favorited = "true";

        }


        button.addEventListener(
            "click",
            async function () {

                // Get logged-in user
                const user = JSON.parse(
                    localStorage.getItem("cosmoxUser")
                );


                // User is not logged in
                if (!user || !user.id) {

                    alert(
                        "Please login to add favorites."
                    );

                    window.location.href =
                        "login.html";

                    return;

                }


                const planet =
                    this.dataset.planet;


                if (!planet) {

                    alert(
                        "Planet information is missing."
                    );

                    return;

                }


                const token =
                    localStorage.getItem("cosmoxToken");

                const isFavorited =
                    this.dataset.favorited === "true";

                const endpoint =
                    isFavorited
                        ? "/api/favorites/planet/remove"
                        : "/api/favorites/planet";


                try {

                    const response =
                        await fetch(
                            endpoint,
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json",
                                    "Authorization":
                                        "Bearer " + token
                                },

                                body: JSON.stringify({

                                    planet: planet

                                })

                            }
                        );


                    const data =
                        await response.json();


                    if (response.ok) {

                        if (isFavorited) {

                            this.textContent =
                                "❤️ Add to Favorites";

                            this.dataset.favorited = "false";

                        } else {

                            this.textContent =
                                "💔 Remove from Favorites";

                            this.dataset.favorited = "true";

                        }


                        // Update localStorage
                        user.favorites =
                            user.favorites || {};


                        user.favorites.planets =
                            data.favorites || [];


                        localStorage.setItem(
                            "cosmoxUser",
                            JSON.stringify(user)
                        );


                    } else {

                        alert(
                            data.message ||
                            "Could not update favorite."
                        );

                    }


                } catch (error) {

                    console.error(
                        "Favorite planet error:",
                        error
                    );


                    alert(
                        "Unable to connect to COSMOX server."
                    );

                }

            }
        );

    });


// ===============================
// Favorite Mission (Add / Remove toggle)
// ===============================

document
    .querySelectorAll(".favorite-mission-btn")
    .forEach((button) => {

        // Set initial button state from localStorage
        const storedUser = JSON.parse(
            localStorage.getItem("cosmoxUser") || "null"
        );

        if (
            storedUser &&
            storedUser.favorites &&
            storedUser.favorites.missions &&
            storedUser.favorites.missions.some(
                existing =>
                    existing.toLowerCase() ===
                    button.dataset.mission.toLowerCase()
            )
        ) {

            button.textContent = "💔 Remove from Favorites";
            button.dataset.favorited = "true";

        }


        button.addEventListener(
            "click",
            async function () {

                // Get logged-in user
                const user = JSON.parse(
                    localStorage.getItem("cosmoxUser")
                );


                // User is not logged in
                if (!user || !user.id) {

                    alert(
                        "Please login to add favorites."
                    );

                    window.location.href =
                        "login.html";

                    return;

                }
                const mission =
                    this.dataset.mission;


                if (!mission) {

                    alert(
                        "Mission information is missing."
                    );

                    return;

                }


                const token =
                    localStorage.getItem("cosmoxToken");

                const isFavorited =
                    this.dataset.favorited === "true";

                const endpoint =
                    isFavorited
                        ? "/api/favorites/mission/remove"
                        : "/api/favorites/mission";


                try {

                    const response =
                        await fetch(
                            endpoint,
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json",
                                    "Authorization":
                                        "Bearer " + token
                                },

                                body: JSON.stringify({

                                    mission: mission

                                })

                            }
                        );


                    const data =
                        await response.json();


                    if (response.ok) {

                        if (isFavorited) {

                            this.textContent =
                                "❤️ Add to Favorites";

                            this.dataset.favorited = "false";

                        } else {

                            this.textContent =
                                "💔 Remove from Favorites";

                            this.dataset.favorited = "true";

                        }


                        // Update localStorage
                        user.favorites =
                            user.favorites || {};


                        user.favorites.missions =
                            data.favorites || [];


                        localStorage.setItem(
                            "cosmoxUser",
                            JSON.stringify(user)
                        );


                    } else {

                        alert(
                            data.message ||
                            "Could not update favorite."
                        );

                    }


                } catch (error) {

                    console.error(
                        "Favorite mission error:",
                        error
                    );


                    alert(
                        "Unable to connect to COSMOX server."
                    );

                }

            }
        );

    });


// ===============================
// ESC Key - Close Gallery
// ===============================

document.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Escape") {

            closeGallery();

        }

    }
);


// ===============================
// AUTO SAVE EXPLORATION HISTORY
// ===============================

document.addEventListener("DOMContentLoaded", async function () {

    const user = JSON.parse(
        localStorage.getItem("cosmoxUser") || "null"
    );

    if (!user || !user.id) {
        return;
    }

    const params = new URLSearchParams(
        window.location.search
    );

    const planet = params.get("planet");
    const mission = params.get("mission");

    let type = "";
    let name = "";

    if (planet) {
        type = "planet";
        name = planet;
    }

    if (mission) {
        type = "mission";
        name = mission;
    }

    if (!type || !name) {
        return;
    }

    const token =
        localStorage.getItem("cosmoxToken");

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
                    type: type,
                    name: name
                })
            }
        );

        const data = await response.json();

        if (response.ok) {

            user.explorationHistory =
                data.history || [];

            localStorage.setItem(
                "cosmoxUser",
                JSON.stringify(user)
            );

            console.log(
                "Exploration saved:",
                type,
                name
            );

        } else {

            console.error(
                "Exploration save failed:",
                data.message
            );

        }

    } catch (error) {

        console.error(
            "Exploration history error:",
            error
        );

    }

});