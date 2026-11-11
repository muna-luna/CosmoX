/* =========================================
   CosmoX SPACE QUIZ
   Quiz Logic
========================================= */


/* =========================
   QUIZ QUESTIONS
========================= */

const questions = [
    {
        question: "Which planet is known as the Red Planet?",
        options: [
            "Venus",
            "Mars",
            "Jupiter",
            "Mercury"
        ],
        answer: "Mars"
    },

    {
        question: "Which is the largest planet in our Solar System?",
        options: [
            "Earth",
            "Saturn",
            "Jupiter",
            "Neptune"
        ],
        answer: "Jupiter"
    },

    {
        question: "Which planet is closest to the Sun?",
        options: [
            "Venus",
            "Mercury",
            "Earth",
            "Mars"
        ],
        answer: "Mercury"
    },

    {
        question: "What is the name of Earth's natural satellite?",
        options: [
            "Titan",
            "Europa",
            "Moon",
            "Phobos"
        ],
        answer: "Moon"
    },

    {
        question: "Which planet is famous for its prominent ring system?",
        options: [
            "Mars",
            "Saturn",
            "Uranus",
            "Venus"
        ],
        answer: "Saturn"
    },

    {
        question: "What is the star at the center of our Solar System?",
        options: [
            "Sirius",
            "Polaris",
            "The Sun",
            "Betelgeuse"
        ],
        answer: "The Sun"
    },

    {
        question: "Which planet is known for having the Great Red Spot?",
        options: [
            "Jupiter",
            "Neptune",
            "Saturn",
            "Mars"
        ],
        answer: "Jupiter"
    },

    {
        question: "Which planet is known as the Blue Planet?",
        options: [
            "Earth",
            "Neptune",
            "Uranus",
            "Venus"
        ],
        answer: "Earth"
    },

    {
        question: "What galaxy contains our Solar System?",
        options: [
            "Andromeda Galaxy",
            "Whirlpool Galaxy",
            "Milky Way Galaxy",
            "Sombrero Galaxy"
        ],
        answer: "Milky Way Galaxy"
    },

    {
        question: "Which planet is the hottest in our Solar System?",
        options: [
            "Mercury",
            "Mars",
            "Venus",
            "Jupiter"
        ],
        answer: "Venus"
    }
];


/* =========================
   DOM ELEMENTS
========================= */

const questionNumber = document.getElementById("question-number");
const scoreElement = document.getElementById("score");
const progressBar = document.getElementById("progress-bar");
const questionElement = document.getElementById("question");
const optionsContainer = document.getElementById("options");
const nextButton = document.getElementById("next-btn");

const quizCard = document.querySelector(".quiz-card");
const resultContainer = document.getElementById("result-container");

const finalScore = document.getElementById("final-score");
const resultMessage = document.getElementById("result-message");
const percentageElement =
    document.getElementById("percentage");

const resultLevel =
    document.getElementById("result-level");


/* =========================
   QUIZ STATE
========================= */

let currentQuestionIndex = 0;
let score = 0;
let selectedAnswer = null;


/* =========================
   INITIALIZE QUIZ
========================= */

function startQuiz() {

    currentQuestionIndex = 0;
    score = 0;
    selectedAnswer = null;

    quizCard.style.display = "block";
    resultContainer.style.display = "none";

    updateScore();

    showQuestion();
}


/* =========================
   SHOW QUESTION
========================= */

function showQuestion() {

    const currentQuestion = questions[currentQuestionIndex];

    selectedAnswer = null;

    /* Question number */

    questionNumber.textContent =
        `Question ${currentQuestionIndex + 1} of ${questions.length}`;


    /* Question */

    questionElement.textContent =
        currentQuestion.question;


    /* Clear old options */

    optionsContainer.innerHTML = "";


    /* Create options */

    currentQuestion.options.forEach((option, index) => {

        const optionButton = document.createElement("button");

        optionButton.type = "button";
        optionButton.classList.add("option");

        optionButton.textContent = option;

        optionButton.dataset.answer = option;

        optionButton.addEventListener(
            "click",
            () => selectAnswer(optionButton, option)
        );

        optionsContainer.appendChild(optionButton);
    });


    /* Update progress */

    updateProgress();


    /* Reset next button */

    nextButton.disabled = true;
    nextButton.style.opacity = "0.55";
    nextButton.style.cursor = "not-allowed";

    nextButton.textContent = "Select an Answer";


    /* Smooth question animation */

    questionElement.style.opacity = "0";

    setTimeout(() => {
        questionElement.style.opacity = "1";
    }, 100);
}


/* =========================
   SELECT ANSWER
========================= */

function selectAnswer(selectedButton, selectedOption) {

    /* Prevent changing answer */

    if (selectedAnswer !== null) {
        return;
    }

    selectedAnswer = selectedOption;


    const currentQuestion = questions[currentQuestionIndex];


    /* Get all option buttons */

    const optionButtons =
        document.querySelectorAll(".option");


    /* Disable all options */

    optionButtons.forEach(button => {
        button.disabled = true;
    });


    /* Check answer */

    if (selectedOption === currentQuestion.answer) {

        selectedButton.classList.add("correct");

        score++;

        updateScore();

    } else {

        selectedButton.classList.add("wrong");


        /* Show correct answer */

        optionButtons.forEach(button => {

            if (button.dataset.answer === currentQuestion.answer) {

                button.classList.add("correct");

            }

        });
    }


    /* Enable next button */

    nextButton.disabled = false;

    nextButton.style.opacity = "1";
    nextButton.style.cursor = "pointer";

    if (currentQuestionIndex === questions.length - 1) {

        nextButton.textContent = "Finish Quiz ✓";

    } else {

        nextButton.textContent = "Next Question →";
    }
}


/* =========================
   NEXT QUESTION
========================= */

function nextQuestion() {

    if (selectedAnswer === null) {
        return;
    }


    currentQuestionIndex++;


    /* Check if quiz is completed */

    if (currentQuestionIndex < questions.length) {

        showQuestion();

    } else {

        showResult();
    }
}


/* =========================
   UPDATE SCORE
========================= */

function updateScore() {

    scoreElement.textContent =
        `Score: ${score}`;
}


/* =========================
   UPDATE PROGRESS
========================= */

function updateProgress() {

    const progress =
        ((currentQuestionIndex + 1) / questions.length) * 100;

    progressBar.style.width = `${progress}%`;
}
/* =========================
   SAVE QUIZ SCORE
========================= */

async function saveQuizScore() {

    try {

        // Get logged-in user
        const storedUser =
            localStorage.getItem("cosmoxUser");

        const token =
            localStorage.getItem("cosmoxToken");


        if (!storedUser || !token) {

            console.log(
                "No logged-in user found."
            );

            return;

        }


        const user =
            JSON.parse(storedUser);


        // Check user ID
        if (!user.id) {

            console.log(
                "User ID not found."
            );

            return;

        }


        // Send score to backend
        const response =
            await fetch("/api/quiz/score", {

                method: "POST",

                headers: {

                    "Content-Type":
                        "application/json",

                    "Authorization":
                        "Bearer " + token

                },

                body: JSON.stringify({

                    score: score

                })

            });


        const data =
            await response.json();


        if (!response.ok) {

            console.error(
                "Unable to save quiz score:",
                data.message
            );

            return;

        }


        // Update localStorage user data
        user.quizScore =
            data.quizScore;

        user.explorerLevel =
            data.explorerLevel;


        localStorage.setItem(

            "cosmoxUser",

            JSON.stringify(user)

        );


        console.log(
            "Quiz score saved successfully 🚀"
        );


    } catch (error) {

        console.error(
            "Quiz score save error:",
            error
        );

    }

}

async function showResult() {

    quizCard.style.display = "none";

    resultContainer.style.display = "block";


    const percentage =
        Math.round(
            (score / questions.length) * 100
        );


    finalScore.textContent =
        `${score} / ${questions.length}`;


    percentageElement.textContent =
        `${percentage}% Accuracy`;


    resultMessage.textContent =
        getResultMessage(score);


    // Save score to backend

    await saveQuizScore();


    // Get updated user data

    const storedUser =
        localStorage.getItem("cosmoxUser");


    if (storedUser) {

        const user =
            JSON.parse(storedUser);


        resultLevel.textContent =
            user.explorerLevel ||
            "Space Beginner";

    }

}
 

/* =========================
   RESULT MESSAGE
========================= */

function getResultMessage(finalScoreValue) {

    const percentage =
        (finalScoreValue / questions.length) * 100;


    if (percentage === 100) {

        return "Perfect mission, Explorer! Your space knowledge is exceptional. 🚀";

    }

    if (percentage >= 80) {

        return "Excellent work, Explorer! You have impressive knowledge of the universe. 🌌";

    }

    if (percentage >= 60) {

        return "Great job, Explorer! Keep exploring and you will master the cosmos. ⭐";

    }

    if (percentage >= 40) {

        return "Good attempt, Explorer! A little more exploration will improve your score. 🪐";

    }

    return "Keep exploring, Explorer! Every mission is a chance to learn something new. 🚀";
}


/* =========================
   NEXT BUTTON EVENT
========================= */

nextButton.addEventListener("click", nextQuestion);


/* =========================
   START QUIZ
========================= */

startQuiz();