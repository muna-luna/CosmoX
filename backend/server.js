const express = require("express");
const path = require("path");
const bcrypt = require("bcrypt");
const fs = require("fs");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const validator = require("validator");
const rateLimit = require("express-rate-limit");

require("dotenv").config();

const app = express();
console.log("MONGO_URI loaded:", !!process.env.MONGO_URI);
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully");
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
    });
    // ==========================================
// MONGODB USER MODEL
// ==========================================

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        favorites: {
            planets: {
                type: [String],
                default: []
            },

            missions: {
                type: [String],
                default: []
            },

            gallery: {
                type: [String],
                default: []
            }
        },

        explorationHistory: {
            type: [mongoose.Schema.Types.Mixed],
            default: []
        },

        quizScore: {
            type: Number,
            default: 0
        },

        explorerLevel: {
            type: String,
            default: "Space Beginner"
        },
        resetPasswordToken: {
            type: String,
            default: null
        },

        resetPasswordExpires: {
            type: Date,
            default: null
        }
    },

    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);
// ==========================================
// JWT HELPER
// ==========================================

function generateToken(userId) {
    return jwt.sign(
        { userId: userId },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
}
// ==========================================
// AUTH MIDDLEWARE
// ==========================================

function verifyToken(req, res, next) {

    const authHeader = req.headers["authorization"];

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "No token provided. Please login."
        });
    }

    const token = authHeader.split(" ")[1];

    try {

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.userId = decoded.userId;

        next();

    } catch (error) {

        return res.status(401).json({
            success: false,
            message: "Invalid or expired session. Please login again."
        });

    }

}
// ==========================================
// EMAIL TRANSPORTER SETUP
// ==========================================

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});
// ==========================================
// RATE LIMITER (for login/signup)
// ==========================================

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // max 10 attempts per IP per window
    message: {
        success: false,
        message: "Too many attempts. Please try again after 15 minutes."
    },
    standardHeaders: true,
    legacyHeaders: false
});
const PORT = 3000;




// ==========================================
// MIDDLEWARE
// ==========================================

app.use(express.json());

app.use(
    express.static(
        path.join(__dirname, "../frontend")
    )
);

app.use(
    "/assets",
    express.static(
        path.join(__dirname, "../assets")
    )
);




// ==========================================
// HOME PAGE
// ==========================================

app.get("/", (req, res) => {

    res.redirect("/pages/index.html");
       
 });


// ==========================================
// PLANETS API
// ==========================================

app.get("/api/planets/:name", (req, res) => {

    const planets = {

        earth: {

            name: "Earth",

            description:
                "Earth is our beautiful blue planet and the only known planet to support life.",

            distance: "149.6 million km",

            diameter: "12,742 km",

            moons: "1",

            temperature: "15°C"

        },


        mars: {

            name: "Mars",

            description:
                "Mars is a cold, rocky world known as the Red Planet.",

            distance: "227.9 million km",

            diameter: "6,779 km",

            moons: "2",

            temperature: "-63°C"

        },


        jupiter: {

            name: "Jupiter",

            description:
                "Jupiter is the largest planet in our solar system.",

            distance: "778.5 million km",

            diameter: "139,820 km",

            moons: "95+",

            temperature: "-110°C"

        },


        moon: {

            name: "Moon",

            description:
                "The Moon is Earth's natural satellite and our closest celestial neighbor.",

            distance: "384,400 km from Earth",

            diameter: "3,474 km",

            moons: "0",

            temperature: "-20°C average"

        }

    };


    const planet =
        planets[req.params.name.toLowerCase()];


    if (!planet) {

        return res.status(404).json({

            message: "Planet not found"

        });

    }


    res.json(planet);

});


// ==========================================
// CONTACT API
// ==========================================

app.post("/api/contact", (req, res) => {

    const { name, email, message } = req.body;


    if (!name || !email || !message) {

        return res.status(400).json({

            success: false,

            message:
                "Please fill in all fields."

        });

    }


    console.log("\n========== NEW CONTACT MESSAGE ==========");

    console.log("Name:", name);

    console.log("Email:", email);

    console.log("Message:", message);

    console.log("=========================================\n");


    res.json({

        success: true,

        message:
            "Message received successfully!"

    });

});


// ==========================================
// MISSIONS API
// ==========================================

app.get("/api/missions/:name", (req, res) => {

    const missions = {


        // ================= APOLLO =================

        apollo: {

            name: "Apollo 11",

            year: "1969",

            agency: "NASA",

            destination: "Moon",

            duration: "8 days",

            crew: "3 astronauts",

            objective:
                "To land astronauts on the Moon, conduct scientific exploration, collect lunar samples, and safely return the crew to Earth.",

            description:
                "Apollo 11 was the first human spaceflight to land astronauts on the Moon.",

            achievements: [

                "First human landing on the Moon",

                "First humans to walk on the lunar surface",

                "Collected lunar samples",

                "Returned safely to Earth"

            ]

        },


        // ================= ARTEMIS =================

        artemis: {

            name: "Artemis II",

            year: "2026",

            agency: "NASA",

            destination: "Moon",

            duration:
                "Approximately 10 days",

            crew:
                "4 astronauts",

            objective:
                "To test the Orion spacecraft and its systems during a crewed journey around the Moon and prepare for future lunar exploration.",

            description:
                "Artemis II is a crewed lunar mission designed to test Orion and prepare for future human exploration of the Moon.",

            achievements: [

                "Crewed lunar flyby mission",

                "Tests Orion spacecraft systems",

                "Prepares for future lunar exploration",

                "Supports NASA's long-term Moon exploration program"

            ]

        },


        // ================= MARS =================

        mars: {

            name: "Mars Exploration",

            year: "Ongoing",

            agency: "NASA",

            destination: "Mars",

            duration:
                "Long-term exploration",

            crew:
                "Robotic spacecraft",

            objective:
                "To study the Martian surface, atmosphere, climate and geology and search for evidence of ancient water and possible past life.",

            description:
                "Mars exploration missions study the planet's surface, atmosphere, climate and the possibility of ancient life.",

            achievements: [

                "Explored the Martian surface",

                "Studied Mars atmosphere",

                "Collected scientific data",

                "Searched for evidence of ancient water"

            ]

        }

    };


    const mission =
        missions[req.params.name.toLowerCase()];


    if (!mission) {

        return res.status(404).json({

            message:
                "Mission not found"

        });

    }


    res.json(mission);

});


 // ==========================================
// SIGNUP API - MONGODB
// ==========================================

app.post("/api/signup", authLimiter, async (req, res) => {

    const { name, email, password } = req.body;

    if (!name || !email || !password) {

        return res.status(400).json({
            success: false,
            message:
                "Name, email and password are required."
        });

    }

    if (!validator.isEmail(email)) {

        return res.status(400).json({
            success: false,
            message: "Please enter a valid email address."
        });

    }

    if (password.length < 6) {

        return res.status(400).json({
            success: false,
            message: "Password must be at least 6 characters long."
        });

    }

    try {

        const normalizedEmail =
            email.trim().toLowerCase();

        // Check existing user
        const existingUser =
            await User.findOne({
                email: normalizedEmail
            });

        if (existingUser) {

            return res.status(409).json({
                success: false,
                message:
                    "An account with this email already exists."
            });

        }

        // Hash password
        const hashedPassword =
            await bcrypt.hash(password, 10);

        // Create user in MongoDB
        const newUser = await User.create({

            name: name.trim(),

            email: normalizedEmail,

            password: hashedPassword,

            favorites: {
                planets: [],
                missions: [],
                gallery: []
            },

            explorationHistory: [],

            quizScore: 0,

            explorerLevel:
                "Space Beginner"

        });

        const token = generateToken(newUser._id);

res.status(201).json({
    success: true,
    message: "Explorer account created successfully!",
    token: token,
    user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email
    }
});

    } catch (error) {

        console.error(
            "Signup error:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Unable to create account."

        });

    }

});
  
// ==========================================
// LOGIN API - MONGODB
// ==========================================

app.post("/api/login", authLimiter, async (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {

        return res.status(400).json({

            success: false,

            message:
                "Email and password are required."

        });

    }

    try {

        const normalizedEmail =
            email.trim().toLowerCase();

        const user =
            await User.findOne({
                email: normalizedEmail
            });

        if (!user) {

            return res.status(401).json({

                success: false,

                message:
                    "Invalid email or password."

            });

        }

        const passwordMatch =
            await bcrypt.compare(
                password,
                user.password
            );

        if (!passwordMatch) {

            return res.status(401).json({

                success: false,

                message:
                    "Invalid email or password."

            });

        }

        const token = generateToken(user._id);

res.json({
    success: true,
    message: "Welcome back, Explorer!",
    token: token,
    user: {
        id: user._id,
        name: user.name,
        email: user.email,
        favorites: user.favorites,
        explorationHistory: user.explorationHistory,
        quizScore: user.quizScore,
        explorerLevel: user.explorerLevel
    }
});

    } catch (error) {

        console.error(
            "Login error:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Unable to login."

        });

    }

});
// ==========================================
// FORGOT PASSWORD - SEND RESET EMAIL
// ==========================================

app.post("/api/forgot-password", authLimiter, async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({
            success: false,
            message: "Email is required."
        });
    }

    try {

        const normalizedEmail =
            email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {

            // Security: don't reveal whether email exists
            return res.json({
                success: true,
                message:
                    "If an account exists with this email, a reset link has been sent."
            });

        }

        // Generate secure random token
        const resetToken =
            crypto.randomBytes(32).toString("hex");

        // Store token and expiry (1 hour from now)
        user.resetPasswordToken = resetToken;
        user.resetPasswordExpires =
            Date.now() + 60 * 60 * 1000;

        await user.save();

        // Build reset link
        const resetLink =
            `http://localhost:3000/reset-password.html?token=${resetToken}`;

        // Send email
        await transporter.sendMail({
            from: `"CosmoX" <${process.env.EMAIL_USER}>`,
            to: user.email,
            subject: "CosmoX Password Reset Request",
            html: `
                <h2>Password Reset Request</h2>
                <p>Hi ${user.name},</p>
                <p>You requested to reset your password. Click the link below to set a new password:</p>
                <p><a href="${resetLink}">${resetLink}</a></p>
                <p>This link will expire in 1 hour. If you didn't request this, please ignore this email.</p>
            `
        });

        res.json({
            success: true,
            message:
                "If an account exists with this email, a reset link has been sent."
        });

    } catch (error) {

        console.error(
            "Forgot password error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Unable to process request."
        });

    }

});
// ==========================================
// RESET PASSWORD - SET NEW PASSWORD
// ==========================================

app.post("/api/reset-password", async (req, res) => {

    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
        return res.status(400).json({
            success: false,
            message: "Token and new password are required."
        });
    }

    if (newPassword.length < 6) {
        return res.status(400).json({
            success: false,
            message: "Password must be at least 6 characters."
        });
    }

    try {

        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message:
                    "Invalid or expired reset link. Please request a new one."
            });
        }

        const hashedPassword =
            await bcrypt.hash(newPassword, 10);

        user.password = hashedPassword;
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;

        await user.save();

        res.json({
            success: true,
            message: "Password has been reset successfully."
        });

    } catch (error) {

        console.error(
            "Reset password error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Unable to reset password."
        });

    }

});
// ==========================================
// FAVORITE PLANET - MONGODB
// ==========================================

app.post("/api/favorites/planet", verifyToken, async (req, res) => {

    const { planet } = req.body;
    const userId = req.userId;
    if (!planet || !userId) {
        return res.status(400).json({
            success: false,
            message: "Planet name and user ID are required."
        });
    }

    try {

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (!user.favorites) {
            user.favorites = {
                planets: [],
                missions: [],
                gallery: []
            };
        }

        if (!user.favorites.planets) {
            user.favorites.planets = [];
        }

        const alreadyFavorite =
            user.favorites.planets.some(
                item =>
                    item.toLowerCase() ===
                    planet.toLowerCase()
            );

        if (!alreadyFavorite) {
            user.favorites.planets.push(planet);
        }

        await user.save();

        res.json({
            success: true,
            message: `${planet} added to favorites.`,
            favorites: user.favorites.planets
        });

    } catch (error) {

        console.error(
            "Favorite planet error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Unable to save favorite planet."
        });
    }

});
// ==========================================
// REMOVE FAVORITE PLANET - MONGODB
// ==========================================

app.post("/api/favorites/planet/remove", verifyToken, async (req, res) => {

    const { planet } = req.body;
    const userId = req.userId;

    if (!planet) {
        return res.status(400).json({
            success: false,
            message: "Planet name is required."
        });
    }

    try {
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        user.favorites.planets = user.favorites.planets.filter(
            item => item.toLowerCase() !== planet.toLowerCase()
        );

        await user.save();

        res.json({
            success: true,
            message: `${planet} removed from favorites.`,
            favorites: user.favorites.planets
        });

    } catch (error) {
        console.error("Remove favorite planet error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to remove favorite planet."
        });
    }

});


// ==========================================
// REMOVE FAVORITE MISSION - MONGODB
// ==========================================

app.post("/api/favorites/mission/remove", verifyToken, async (req, res) => {

    const { mission } = req.body;
    const userId = req.userId;

    if (!mission) {
        return res.status(400).json({
            success: false,
            message: "Mission name is required."
        });
    }

    try {
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        user.favorites.missions = user.favorites.missions.filter(
            item => item.toLowerCase() !== mission.toLowerCase()
        );

        await user.save();

        res.json({
            success: true,
            message: `${mission} removed from favorites.`,
            favorites: user.favorites.missions
        });

    } catch (error) {
        console.error("Remove favorite mission error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to remove favorite mission."
        });
    }

});


// ==========================================
// REMOVE FAVORITE GALLERY ITEM - MONGODB
// ==========================================

app.post("/api/favorites/gallery/remove", verifyToken, async (req, res) => {

    const { item } = req.body;
    const userId = req.userId;

    if (!item) {
        return res.status(400).json({
            success: false,
            message: "Gallery item is required."
        });
    }

    try {
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        user.favorites.gallery = user.favorites.gallery.filter(
            existing => existing.toLowerCase() !== item.toLowerCase()
        );

        await user.save();

        res.json({
            success: true,
            message: `${item} removed from favorites.`,
            favorites: user.favorites.gallery
        });

    } catch (error) {
        console.error("Remove favorite gallery error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to remove favorite gallery item."
        });
    }

});

// ==========================================
// GET USER PROFILE - MONGODB
// ==========================================

app.get("/api/users/:userId", verifyToken, async (req, res) => {

    // Security: only allow a user to fetch their own profile
    if (req.params.userId !== req.userId) {
        return res.status(403).json({
            success: false,
            message: "Access denied."
        });
    }

    const { userId } = req.params;
    
    if (!userId) {

        return res.status(400).json({
            success: false,
            message: "User ID is required."
        });

    }

    try {

        const user = await User
            .findById(userId)
            .select("-password");

        if (!user) {

            return res.status(404).json({
                success: false,
                message: "User not found."
            });

        }

        res.json({

            success: true,

            user: {

                id: user._id,

                name: user.name,

                email: user.email,

                favorites: user.favorites,

                explorationHistory:
                    user.explorationHistory,

                quizScore:
                    user.quizScore,

                explorerLevel:
                    user.explorerLevel

            }

        });

    } catch (error) {

        console.error(
            "Profile error:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Unable to load user profile."

        });

    }

});
// ==========================================
// UPDATE USER PROFILE - MONGODB
// ==========================================

app.put("/api/users/update", verifyToken, async (req, res) => {

    const { name, email } = req.body;
    const userId = req.userId;

    if (!name || !email) {
        return res.status(400).json({
            success: false,
            message: "Name and email are required."
        });
    }

    if (!validator.isEmail(email)) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid email address."
        });
    }

    try {

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail,
            _id: { $ne: userId }
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "This email is already in use by another account."
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        user.name = name.trim();
        user.email = normalizedEmail;

        await user.save();

        res.json({
            success: true,
            message: "Profile updated successfully.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Profile update error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to update profile."
        });
    }

});

// ==========================================
// FAVORITE MISSION - MONGODB
// ==========================================

app.post("/api/favorites/mission", verifyToken, async (req, res) => {

    const { mission } = req.body;
    const userId = req.userId;

    if (!mission || !userId) {
        return res.status(400).json({
            success: false,
            message: "Mission name and user ID are required."
        });
    }

    try {

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (!user.favorites) {
            user.favorites = {
                planets: [],
                missions: [],
                gallery: []
            };
        }

        if (!user.favorites.missions) {
            user.favorites.missions = [];
        }

        const alreadyFavorite =
            user.favorites.missions.some(
                item =>
                    item.toLowerCase() ===
                    mission.toLowerCase()
            );

        if (!alreadyFavorite) {
            user.favorites.missions.push(mission);
        }

        await user.save();

        res.json({
            success: true,
            message: `${mission} added to favorites.`,
            favorites: user.favorites.missions
        });

    } catch (error) {

        console.error(
            "Favorite mission error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Unable to save favorite mission."
        });
    }

});
// ==========================================
// FAVORITE GALLERY ITEM - MONGODB
// ==========================================

app.post("/api/favorites/gallery", verifyToken, async (req, res) => {

    const { item } = req.body;
    const userId = req.userId;
    if (!item || !userId) {
        return res.status(400).json({
            success: false,
            message: "Gallery item and user ID are required."
        });
    }

    try {

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (!user.favorites) {
            user.favorites = {
                planets: [],
                missions: [],
                gallery: []
            };
        }

        if (!user.favorites.gallery) {
            user.favorites.gallery = [];
        }

        const alreadyFavorite =
            user.favorites.gallery.some(
                existing =>
                    existing.toLowerCase() ===
                    item.toLowerCase()
            );

        if (!alreadyFavorite) {
            user.favorites.gallery.push(item);
        }

        await user.save();

        res.json({
            success: true,
            message: `${item} added to favorites.`,
            favorites: user.favorites.gallery
        });

    } catch (error) {

        console.error(
            "Favorite gallery error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Unable to save favorite gallery item."
        });
    }

});
// ==========================================
// SAVE EXPLORATION - MONGODB
// ==========================================

app.post("/api/explorations", verifyToken, async (req, res) => {

    const { type, name } = req.body;
    const userId = req.userId;
    if (!type || !name || !userId) {
        return res.status(400).json({
            success: false,
            message: "Type, name and user ID are required."
        });
    }

    try {

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (!user.explorationHistory) {
            user.explorationHistory = [];
        }

        const alreadyExists = user.explorationHistory.some(
            item =>
                (item.name || "").toLowerCase() === name.toLowerCase() &&
                (item.type || "").toLowerCase() === type.toLowerCase()
        );

        if (!alreadyExists) {
            user.explorationHistory.push({
                type: type,
                name: name,
                date: new Date().toLocaleDateString()
            });
        }

        await user.save();

        res.json({
            success: true,
            message: `${name} added to exploration history.`,
            history: user.explorationHistory
        });

    } catch (error) {

        console.error("Exploration save error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to save exploration."
        });
    }

});
// ==========================================
// SAVE QUIZ SCORE - MONGODB
// ==========================================

app.post("/api/quiz/score", verifyToken, async (req, res) => {

    const { score } = req.body;
    const userId = req.userId;
    // =================================
    // VALIDATION
    // =================================

    if (!userId || score === undefined) {

        return res.status(400).json({
            success: false,
            message: "User ID and quiz score are required."
        });

    }

    if (
        typeof score !== "number" ||
        score < 0 ||
        score > 10
    ) {

        return res.status(400).json({
            success: false,
            message: "Invalid quiz score."
        });

    }

    try {

        // =================================
        // FIND USER
        // =================================

        const user = await User.findById(userId);

        if (!user) {

            return res.status(404).json({
                success: false,
                message: "User not found."
            });

        }

        // =================================
        // UPDATE QUIZ SCORE
        // =================================

        user.quizScore = score;

        // =================================
        // UPDATE EXPLORER LEVEL
        // =================================

        if (score === 10) {
            user.explorerLevel = "Cosmic Master";
        }
        else if (score >= 8) {
            user.explorerLevel = "Space Expert";
        }
        else if (score >= 6) {
            user.explorerLevel = "Space Explorer";
        }
        else if (score >= 4) {
            user.explorerLevel = "Space Adventurer";
        }
        else {
            user.explorerLevel = "Space Beginner";
        }

        // =================================
        // SAVE USER DATA
        // =================================

        await user.save();

        // =================================
        // RESPONSE
        // =================================

        res.json({
            success: true,
            message: "Quiz score saved successfully.",
            quizScore: user.quizScore,
            explorerLevel: user.explorerLevel
        });

    } catch (error) {

        console.error("Quiz score error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to save quiz score."
        });

    }

});

// ==========================================
// EXPLORATION HISTORY - MONGODB
// ==========================================

app.post("/api/explorations", async (req, res) => {

    const { type, name, userId } = req.body;

    if (!type || !name || !userId) {
        return res.status(400).json({
            success: false,
            message:
                "Type, name and user ID are required."
        });
    }

    try {

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (!user.explorationHistory) {
            user.explorationHistory = [];
        }

        // Check duplicate exploration
        const alreadyExplored =
            user.explorationHistory.some(item =>
                String(item.type).toLowerCase() ===
                    String(type).toLowerCase() &&
                String(item.name).toLowerCase() ===
                    String(name).toLowerCase()
            );

        if (alreadyExplored) {
            return res.json({
                success: true,
                message: "Already recorded in exploration history.",
                history: user.explorationHistory
            });
        }

        // Add new exploration
        user.explorationHistory.push({
            type: type,
            name: name,
            date: new Date()
        });

        await user.save();

        res.status(201).json({
            success: true,
            message: "Exploration recorded successfully.",
            history: user.explorationHistory
        });

    } catch (error) {

        console.error(
            "Exploration history error:",
            error
        );

        res.status(500).json({
            success: false,
            message:
                "Unable to save exploration history."
        });
    }
});
// ==============================================
// 404 PAGE 
// ==============================================

app.use((req, res) => {
    if (req.originalUrl.startsWith("/api")) {
        return res.status(404).json({
            success: false,
            message: "API route not found."
        });
    }
    res.status(404).sendFile(
        path.join(__dirname, "../frontend/pages/404.html")
    );
});
 
// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {

    console.log(
        `🚀 CosmoX Server running at http://localhost:${PORT}`
    );

});