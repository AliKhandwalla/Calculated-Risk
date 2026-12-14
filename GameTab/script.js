// these are the variables that keep track of the game
let deck = [];
let hands = [[], [], [], []];
let scores = [0, 0, 0, 0];
let names = ["You", "Bot 1", "Bot 2", "Bot 3"];

let playedCards = [];
let botCards = [];
let round = 1;
let correctAnswer = 0;
let answered = false;
let roundFinished = false;

// gets the elements from the html that we need to change
const playerCards = document.querySelector(".player-cards");
const tableCards = document.querySelectorAll(".played-cards .card");
const opponents = document.querySelectorAll(".opponent");
const roundInfo = document.querySelectorAll(".round-info p");

const question = document.querySelector(".question");
const questionLabel = document.querySelector(".question-label");
const information = document.querySelector(".information-box ul");

const answerInput = document.querySelector("#probability-answer");
const submitButton = document.querySelector(".submit-button:not(#next-round)");
const feedback = document.querySelector("#answer-feedback");
const nextButton = document.querySelector("#next-round");

// creates all 52 cards and adds them to the deck
for (let i = 1; i <= 52; i++) {
    deck.push(i);
}

// gives each player 13 random cards
for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 13; j++) {
        let index = Math.floor(Math.random() * deck.length);
        let card = deck.splice(index, 1)[0];
        hands[i].push(card);
    }
}

// updates the information that the player sees on the screen
function updateDisplay() {
    roundInfo[0].textContent = "Round " + round + " / 13";
    roundInfo[1].textContent = "Your Score: " + scores[0];

    document.querySelector(".player-heading p").textContent =
        hands[0].length + " Cards";

    // updates the cards and scores for each bot
    for (let i = 0; i < 3; i++) {
        let info = opponents[i].querySelectorAll("p");

        info[0].textContent = hands[i + 1].length + " Cards";
        info[1].textContent = "Score: " + scores[i + 1];
    }

    // removes the old buttons before showing the current hand
    playerCards.innerHTML = "";

    for (let i = 0; i < hands[0].length; i++) {
        let card = hands[0][i];
        let button = document.createElement("button");

        button.className = "card";
        button.textContent = card;

        button.onclick = function() {
            playCard(card);
        };

        playerCards.appendChild(button);
    }
}

// generates a probability question based on the remaining cards
function generateQuestion() {
    let unknownCards = [];

    // checks which cards the player has not seen yet
    for (let i = 1; i <= 52; i++) {
        if (!hands[0].includes(i) && !playedCards.includes(i)) {
            unknownCards.push(i);
        }
    }

    questionLabel.textContent = "Question " + round;

    information.innerHTML =
        "<li>Cards in your hand: " + hands[0].length + "</li>" +
        "<li>Cards already played: " + playedCards.length + "</li>" +
        "<li>Cards in Bot 2s hand: " + hands[2].length + "</li>" +
        "<li>Unknown cards: " + unknownCards.join(", ") + "</li>";

    // there are no unknown cards left during the final round
    if (unknownCards.length === 0) {
        question.textContent = "No unknown cards remain so play your final card";
        answered = true;
        submitButton.disabled = true;
        return;
    }

    // picks a random card from the players hand
    let index = Math.floor(Math.random() * hands[0].length);
    let target = hands[0][index];

    let favorableCards = 0;

    // counts how many unknown cards are greater than the target
    for (let i = 0; i < unknownCards.length; i++) {
        if (unknownCards[i] > target) {
            favorableCards++;
        }
    }

    // calculates the correct answer as a whole number percentage
    correctAnswer = Math.round(
        favorableCards / unknownCards.length * 100
    );

    question.textContent =
        "What is the probability that a randomly selected card from Bot 2's remaining hand is greater than " +
        target + "? Enter the nearest whole percent.";
}

// checks if the player answered the question correctly
submitButton.onclick = function() {
    if (answerInput.value.trim() === "") {
        feedback.textContent = "Please enter an answer";
        return;
    }

    let answer = Number(answerInput.value);

    // checks if the answer is a valid percentage
    if (!Number.isInteger(answer) || answer < 0 || answer > 100) {
        feedback.textContent = "Enter a whole number between 0 and 100";
        return;
    }

    // checks if the answer is correct
    if (answer === correctAnswer) {
        feedback.textContent = "Correct! You can now play a card";
        answered = true;
        submitButton.disabled = true;
    } else {
        feedback.textContent = "Incorrect answer, try again";
    }
};

// starts a new round and makes each bot play a random card
function startRound() {
    answered = false;
    roundFinished = false;
    botCards = [];

    answerInput.value = "";
    feedback.textContent = "";
    submitButton.disabled = false;
    nextButton.hidden = true;

    // each bot picks a random card from its hand
    for (let i = 1; i < 4; i++) {
        let index = Math.floor(Math.random() * hands[i].length);
        let card = hands[i].splice(index, 1)[0];

        botCards.push(card);
        playedCards.push(card);

        tableCards[i - 1].textContent = card;
    }

    // resets the players spot on the table
    tableCards[3].textContent = "?";
    tableCards[3].classList.add("empty-card");

    updateDisplay();
    generateQuestion();
}

// runs when the player clicks on one of their cards
function playCard(card) {
    if (roundFinished) {
        return;
    }

    if (!answered) {
        feedback.textContent = "Answer the probability question first";
        return;
    }

    // removes the card from the players hand
    let index = hands[0].indexOf(card);
    hands[0].splice(index, 1);
    playedCards.push(card);

    // displays the players card on the table
    tableCards[3].textContent = card;
    tableCards[3].classList.remove("empty-card");

    // assumes the player won and then checks the bots cards
    let highestCard = card;
    let winner = 0;

    for (let i = 0; i < 3; i++) {
        if (botCards[i] > highestCard) {
            highestCard = botCards[i];
            winner = i + 1;
        }
    }

    // gives the winner a point
    scores[winner]++;
    roundFinished = true;

    feedback.textContent = names[winner] + " won the round";

    updateDisplay();

    // checks if the game is finished
    if (round === 13) {
        endGame();
    } else {
        nextButton.hidden = false;
    }
}

// moves onto the next round when the button is clicked
nextButton.onclick = function() {
    round++;
    startRound();
};

// finds who had the highest score at the end of the game
function endGame() {
    let highestScore = Math.max(
        scores[0], scores[1], scores[2], scores[3]
    );

    let winners = [];

    // checks for ties as well
    for (let i = 0; i < 4; i++) {
        if (scores[i] === highestScore) {
            winners.push(names[i]);
        }
    }

    document.querySelector(".game-status h2").textContent = "Game Over";

    feedback.textContent =
        "Game winner: " + winners.join(" and ") +
        " with " + highestScore + " points";
}

// starts the game when the page loads
startRound();