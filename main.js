// randomize array
// share as

const generateLetterOrder = () => {
    const orders = [
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
        "VCEWLUYGKRFSDXNZBPHTIMQJOA",
        "CDQTGRXYEHIZVMUAONLKWBSFPJ",
        "FLWQKBCHXGYPDTONJAEVMIZURS",
        "VPFIQENWLGYRZTUCMOXDBHKJSA",
        "BLEKRTGNHCFDPOZWQVSAJMIYXU"
    ]
    const params = new URLSearchParams(window.location.search);
    const pcode = params.get("code");

    const randCode = () => Math.floor(Math.random() * orders.length);
    const code = pcode && parseInt(pcode) && 0 <= parseInt(pcode) && parseInt(pcode) < orders.length ? parseInt(pcode) : randCode();

    document.getElementById("code").innerHTML = code;

    return orders[code];

    // todo apparently javascript seeded randomization is nontrivial

    // default: randomize
    // print code for sharing
}
const letters = generateLetterOrder();
//const letters = "TALBCDEFGHIJKLMNOPQRSTUVWXYZ"

const allowedLetters = new Set([" "]);
const answerBank = {
    "talc": "talc",
    "talcum": "talc",
    "gypsum": "gypsum",
    "calcite": "calcite",
    "fluorite": "fluorite",
    "fluorspar": "fluorite",
    "apatite": "apatite",
    "orthoclase": "orthoclase",
    "orthoclasefeldspar": "orthoclase",
    "quartz": "quartz",
    "topaz": "topaz",
    "corundum": "corundum",
    "diamond": "diamond"
}
const TARGET = 10;


const startDisplay = () => {
    console.log("Displaying letters");

    const f = (i) => {
        if (document.getElementById("lock").dataset.locked) return;
        if (i === letters.length) lockHandler();

        const letter = letters[i];
        revealLetter(letter);

        setTimeout(() => f(i+1), 1000)
    };

    f(0);
}

const revealLetter = (letter) => {
    console.log(`Displaying letter ${letter}`);
    const letterKey = document.createElement("div");
    letterKey.classList.add("letter-key");
    letterKey.dataset.val = letter;
    letterKey.textContent = letter;

    const letterBar = document.getElementById("letters");
    letterBar.appendChild(letterKey);
}

const startHandler = () => {
    startDisplay();
    document.getElementById("start").classList.toggle("hidden");
    document.getElementById("lock").classList.toggle("hidden");
};
document.getElementById("start").addEventListener("click", startHandler);


const startTimer = () => {

    countdown = (n) => {
        document.getElementById("timer").innerHTML = n;
        setTimeout(countdown, 1000, n+1);
    }
    countdown(0);
}


const lockHandler = () => {
    const lock = document.getElementById("lock");
    lock.dataset.locked = true;
    lock.classList.toggle("hidden");

    document.getElementById("give-up").classList.toggle("hidden");
    document.getElementById("entry").classList.toggle("hidden");
    document.getElementById("timerC").classList.toggle("hidden");

    for (const letterKey of document.getElementById("letters").children) {
        allowedLetters.add(letterKey.dataset.val);
    }
    startTimer();
};
document.getElementById("lock").addEventListener("click", lockHandler);

const handleInput = (e) => {
    if (!e.data) return;
    if (e.data.length > 1) {
        e.preventDefault();
        return; // todo accommodate non-english exceptions
    }
    if (!allowedLetters.has(e.data.toUpperCase())) {
        e.preventDefault();
        return;
    }
}
document.getElementById("user-input").addEventListener("beforeinput", handleInput);

const scoreInput = (userInput) => {
    // todo more rigorous validation re: prohibited letters

    const normalize = (s) => {
        return answerBank[s.toLowerCase().replaceAll(" ", "")]
    }

    const sub = normalize(userInput);
    const validation = answerBank[sub];
    if (validation) {
        // todo: block answers with prohibited letters
        if (sub in submissions) {
            // todo: propagate error
            err = `Submission ${sub} already submitted`;
            return;
        }
        submissions[sub] = true;

        const subTable = document.getElementById("submissions");
        const row = subTable.insertRow(0);
        const newSub = row.insertCell(0);
        newSub.innerHTML = sub; // todo: prettify
        // todo: display submission real text

        const oldScore = document.getElementById("score");
        const newScore = parseInt(score.dataset.score, 10) + 1;
        score.dataset.score = newScore;
        score.innerHTML = newScore;

        if (newScore == TARGET) endGame();
    }
}
const endGame = () => {

    // todo: score based on final submission if give up
    // score: number of entries -> number of prohibited letters -> lower time
    document.getElementById("timerC").classList.toggle("hidden");
    document.getElementById("give-up").classList.toggle("hidden");
    document.getElementById("scoreC").classList.toggle("hidden");

    const scoreA = document.getElementById("score").dataset.score;
    const scoreB = 27 - allowedLetters.size;
    const scoreC = document.getElementById("timer").innerHTML;

    const score = `${scoreA}.${scoreB} (${scoreC} seconds)`;
    const scoreExp = `You found ${scoreA} elements with ${scoreB} prohibited letters in ${scoreC} seconds!`
    // todo print allowed letters

    document.getElementById("outcome").innerHTML = `Score: ${score}. ${scoreExp}`;

    console.log(score);
    console.log(scoreExp);
}
document.getElementById("give-up").addEventListener("click", endGame);

const f = document.getElementById('entry');
f.onsubmit = (e) => {
    e.preventDefault();
    const userInput = f.querySelector('input[name="user-input"]').value;
    f.reset();
    scoreInput(userInput);
}

const submissions = {};
