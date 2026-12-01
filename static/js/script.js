/* ================= AVATARS ================= */
const AVATARS = {
    boy: `<img src="/static/images/boy.png" alt="Boy" style="width:100%; height:100%; object-fit:cover; border-radius:50%;">`,
    girl: `<img src="/static/images/girl.png" alt="Girl" style="width:100%; height:100%; object-fit:cover; border-radius:50%;">`,
    robot: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <line x1="50" y1="18" x2="50" y2="8" stroke="#00e5ff" stroke-width="3"/>
        <circle cx="50" cy="7" r="4.5" fill="#ff3cac"/>
        <rect x="44" y="64" width="12" height="10" fill="#4a5aa0"/>
        <path d="M22 100 Q24 74 50 72 Q76 74 78 100Z" fill="#2a3566" stroke="#00e5ff" stroke-width="1.5"/>
        <circle cx="50" cy="88" r="4.5" fill="#ffb020"/>
        <rect x="12" y="34" width="9" height="17" rx="3" fill="#00e5ff"/>
        <rect x="79" y="34" width="9" height="17" rx="3" fill="#00e5ff"/>
        <rect x="21" y="18" width="58" height="48" rx="13" fill="#2a3566" stroke="#00e5ff" stroke-width="2"/>
        <rect x="28" y="27" width="44" height="30" rx="8" fill="#050914"/>
        <circle cx="40" cy="40" r="5.5" fill="#00e5ff"/>
        <circle cx="60" cy="40" r="5.5" fill="#00e5ff"/>
        <circle cx="41.5" cy="38.5" r="1.8" fill="#ffffff"/>
        <circle cx="61.5" cy="38.5" r="1.8" fill="#ffffff"/>
        <path d="M41 49 Q50 55 59 49" stroke="#00e5ff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    </svg>`
};

function fillAvatars() {
    document.querySelectorAll("[data-avatar]").forEach(el => {
        const keep = el.querySelector(".wave");
        el.innerHTML = AVATARS[el.dataset.avatar];
        if (keep) el.appendChild(keep);
    });
}

/* ================= ELEMENTS ================= */
const cells = document.querySelectorAll(".cell");
const board = document.getElementById("game-board");
const winLine = document.getElementById("win-line");
const gameMode = document.getElementById("game-mode");
const algorithm = document.getElementById("algorithm");
const algoBox = document.getElementById("algorithm-box");
const namesBox = document.getElementById("names");
const p1Input = document.getElementById("p1-name");
const p2Input = document.getElementById("p2-name");
const tagline = document.getElementById("tagline");
const newGameButton = document.getElementById("new-game-btn");
const statusText = document.getElementById("status");
const messageText = document.getElementById("message");
const gameInfo = document.querySelector(".game-info");

/* sound controls (welcome screen + sidebar share the same logic) */
const soundToggles = document.querySelectorAll("[data-sound-toggle]");
const volumeSliders = document.querySelectorAll(".volume-slider");
const volumeValues = document.querySelectorAll(".volume-value");

const humanCard = document.querySelector(".character.human");
const robotCard = document.querySelector(".character.robot");
const humanPic = document.getElementById("human-pic");
const robotPic = document.getElementById("robot-pic");
const humanName = document.getElementById("human-name");
const robotName = document.getElementById("robot-name");
const humanSub = document.getElementById("human-sub");
const robotSub = document.getElementById("robot-sub");

const welcome = document.getElementById("welcome");
const welcomeCard = document.getElementById("welcome-card");
const startButton = document.getElementById("start-btn");

const result = document.getElementById("result");
const resultCard = document.getElementById("result-card");
const resultEmoji = document.getElementById("result-emoji");
const resultTitle = document.getElementById("result-title");
const resultText = document.getElementById("result-text");
const resultHuman = document.getElementById("result-human");
const resultRobot = document.getElementById("result-robot");
const playAgainButton = document.getElementById("play-again-btn");
const fx = document.getElementById("fx");

let gameState = null;
let isRequesting = false;
let resultTimer = null;
let lineTimer = null;

/* ================= SOUND ENGINE ================= */
let soundOn = true;
let masterVolume = 0.7;          // 0 to 1
let audioCtx = null;
let masterGain = null;           // controlled by the volume slider
let busGain = null;              // every sound goes in here (dry + reverb)

try {
    soundOn = localStorage.getItem("ttt-sound") !== "off";
    const saved = parseFloat(localStorage.getItem("ttt-volume"));
    if (!isNaN(saved)) masterVolume = Math.min(1, Math.max(0, saved));
} catch (e) {}

function canPlay() {
    return soundOn && masterVolume > 0;
}

function makeImpulse(ctx, seconds, decay) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
        const data = buffer.getChannelData(ch);
        for (let i = 0; i < length; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
        }
    }
    return buffer;
}

function getAudio() {
    if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AC();

        masterGain = audioCtx.createGain();
        masterGain.gain.value = masterVolume;

        const compressor = audioCtx.createDynamicsCompressor();
        compressor.threshold.value = -18;
        compressor.ratio.value = 4;

        busGain = audioCtx.createGain();

        const reverb = audioCtx.createConvolver();
        reverb.buffer = makeImpulse(audioCtx, 1.8, 2.8);
        const wet = audioCtx.createGain();
        wet.gain.value = 0.25;

        busGain.connect(masterGain);                       // dry sound
        busGain.connect(reverb);                           // soft room echo
        reverb.connect(wet);
        wet.connect(masterGain);
        masterGain.connect(compressor);
        compressor.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
}

/* one soft synth note (low-pass filtered so it is never harsh) */
function tone(freq, delay, duration, type = "sine", volume = 0.2, freqEnd = null, cutoff = 5000) {
    if (!canPlay()) return;

    const ctx = getAudio();
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 20), t + duration);

    filter.type = "lowpass";
    filter.frequency.value = cutoff;

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(busGain);
    osc.start(t);
    osc.stop(t + duration + 0.05);
}

/* glockenspiel / bell note: fundamental + soft overtones */
function bell(freq, delay = 0, duration = 0.7, volume = 0.2) {
    [[1, 1], [2, 0.35], [3, 0.15], [4.2, 0.06]].forEach(([mult, level]) => {
        const d = duration / (1 + (mult - 1) * 0.5);
        tone(freq * mult, delay, d, "sine", volume * level, null, 9000);
    });
}

/* warm pad chord */
function chord(freqs, delay, duration, volume = 0.1) {
    freqs.forEach(f => {
        tone(f, delay, duration, "triangle", volume, null, 2400);
        tone(f / 2, delay, duration, "sine", volume * 0.7, null, 1200);
    });
}

/* ================= VOICE ================= */
const voices = { friendly: null, robot: null };

function pickVoices() {
    if (!("speechSynthesis" in window)) return;

    const english = window.speechSynthesis.getVoices()
        .filter(v => v.lang && v.lang.toLowerCase().startsWith("en"));
    if (!english.length) return;

    const find = patterns => {
        for (const p of patterns) {
            const v = english.find(x => p.test(x.name));
            if (v) return v;
        }
        return null;
    };

    voices.friendly =
        find([/natural.*(aria|jenny|ana|michelle)/i, /(aria|jenny|ana|michelle).*natural/i,
              /google us english/i, /google uk english female/i,
              /samantha|karen|serena|victoria|zira|susan|hazel/i, /female/i]) || english[0];

    voices.robot =
        find([/natural.*(guy|davis|ryan|christopher)/i, /google uk english male/i,
              /daniel|alex|david|mark|george|fred|ryan|guy|male/i]) || voices.friendly;
}

if ("speechSynthesis" in window) {
    pickVoices();
    window.speechSynthesis.onvoiceschanged = pickVoices;
}

function cancelSpeech() {
    if ("speechSynthesis" in window) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
    }
}

/* who = "friendly" (game host) or "robot" (Robo, deeper voice) */
function speak(text, who = "friendly", queue = false) {
    if (!canPlay() || !("speechSynthesis" in window)) return;

    try {
        const synth = window.speechSynthesis;
        if (!queue) synth.cancel();

        const voice = new SpeechSynthesisUtterance(text);
        const chosen = who === "robot" ? voices.robot : voices.friendly;

        if (chosen) {
            voice.voice = chosen;
            voice.lang = chosen.lang;
        }
        voice.rate = who === "robot" ? 0.92 : 1.0;
        voice.pitch = who === "robot" ? 0.75 : 1.08;
        voice.volume = Math.min(1, masterVolume);
        synth.speak(voice);
    } catch (e) {}
}

/* ================= SOUND EFFECTS ================= */
const sounds = {
    click: () => {
        bell(1319, 0, 0.18, 0.12);
        tone(2200, 0, 0.04, "triangle", 0.04);
    },

    /* X = bright, high bell */
    X: (delay = 0) => {
        bell(659, delay, 0.5, 0.22);
        bell(988, delay + 0.07, 0.4, 0.13);
    },

    /* O = warm, lower bell */
    O: (delay = 0) => {
        bell(440, delay, 0.55, 0.22);
        bell(587, delay + 0.09, 0.45, 0.13);
    },

    /* little "robot is thinking" beeps */
    think: () => {
        tone(660, 0, 0.07, "square", 0.05, null, 1800);
        tone(880, 0.1, 0.07, "square", 0.05, null, 1800);
        tone(740, 0.2, 0.09, "square", 0.05, null, 1800);
    },

    /* bubble pop (balloons) */
    pop: () => tone(420, 0, 0.12, "sine", 0.16, 1000, 3000),

    /* winning line sweep */
    zap: () => {
        tone(300, 0, 0.45, "sine", 0.13, 1400, 4000);
        bell(1568, 0.25, 0.6, 0.12);
    },

    welcomeBig: () => {
        tone(65, 0, 0.9, "sine", 0.3, null, 400);
        [523, 587, 659, 784, 880, 1047, 1319].forEach((f, i) => {
            bell(f, 0.2 + i * 0.11, 0.7, 0.2);
        });
        chord([523, 659, 784, 1047], 1.1, 1.6, 0.12);
        bell(2093, 1.15, 1.2, 0.1);
    },

    win: () => {
        [523, 659, 784, 1047].forEach((f, i) => bell(f, i * 0.13, 0.8, 0.22));
        chord([523, 659, 784, 1047], 0.6, 1.8, 0.13);
        bell(1319, 0.65, 1.4, 0.16);
        bell(1568, 0.8, 1.4, 0.12);
    },

    /* gentle "aww" slide down (not harsh) */
    lose: () => {
        [392, 349, 311, 262].forEach((f, i) => {
            tone(f, i * 0.34, 0.5, "triangle", 0.16, f * 0.94, 1400);
        });
        chord([196, 233, 294], 1.3, 1.4, 0.07);
    },

    draw: () => {
        bell(523, 0, 0.6, 0.18);
        bell(392, 0.3, 0.7, 0.18);
        chord([262, 330, 392], 0.6, 1, 0.08);
    }
};

/* ================= SOUND UI (volume + mute) ================= */
function saveSound() {
    try {
        localStorage.setItem("ttt-sound", soundOn ? "on" : "off");
        localStorage.setItem("ttt-volume", String(masterVolume));
    } catch (e) {}
}

function applyVolume() {
    if (masterGain && audioCtx) {
        masterGain.gain.setTargetAtTime(masterVolume, audioCtx.currentTime, 0.02);
    }
}

function refreshSoundUI() {
    const muted = !canPlay();
    const percent = Math.round(masterVolume * 100);

    soundToggles.forEach(btn => {
        btn.classList.toggle("muted", muted);
        if (btn.dataset.soundToggle === "icon") {
            btn.textContent = muted ? "🔇" : (masterVolume < 0.35 ? "🔉" : "🔊");
        } else {
            btn.textContent = muted ? "🔇 Sound: Off" : "🔊 Sound: On";
        }
    });

    volumeSliders.forEach(slider => {
        slider.value = muted && !soundOn ? percent : percent;
        slider.style.setProperty("--fill", percent + "%");
    });

    volumeValues.forEach(label => {
        label.textContent = soundOn ? percent + "%" : "Off";
    });
}

function toggleSound() {
    if (canPlay()) {
        soundOn = false;
        cancelSpeech();
    } else {
        soundOn = true;
        if (masterVolume === 0) masterVolume = 0.7;
        applyVolume();
    }
    saveSound();
    refreshSoundUI();
    if (canPlay()) sounds.click();
}

function setVolume(percent) {
    masterVolume = Math.min(1, Math.max(0, percent / 100));
    if (masterVolume > 0 && !soundOn) soundOn = true;   // moving the slider turns sound back on
    if (masterVolume === 0) cancelSpeech();
    applyVolume();
    saveSound();
    refreshSoundUI();
}

soundToggles.forEach(btn => btn.addEventListener("click", toggleSound));

volumeSliders.forEach(slider => {
    slider.addEventListener("input", () => setVolume(Number(slider.value)));
    slider.addEventListener("change", () => sounds.click());   // tick at the new volume
});

/* browsers only allow audio after a click, so wake it up on the first touch */
document.addEventListener("pointerdown", () => { if (canPlay()) getAudio(); }, { once: true });

refreshSoundUI();

/* ================= EFFECTS ================= */
const PARTY_COLORS = ["#ff3cac", "#ffb020", "#00e5ff", "#7a5cff", "#4dffb0", "#ffe14d"];

function clearFx() {
    fx.innerHTML = "";
}

function launchBalloons(count = 22) {
    for (let i = 0; i < count; i++) {
        const balloon = document.createElement("div");
        const delay = Math.random() * 1.4;
        const duration = 4 + Math.random() * 3;

        balloon.className = "balloon";
        balloon.style.left = Math.random() * 94 + "%";
        balloon.style.background = PARTY_COLORS[i % PARTY_COLORS.length];
        balloon.style.animationDuration = duration + "s";
        balloon.style.animationDelay = delay + "s";
        fx.appendChild(balloon);

        if (i % 3 === 0) {
            setTimeout(() => sounds.pop(), (delay + duration * 0.4) * 1000);
        }
    }

    for (let i = 0; i < 45; i++) {
        const piece = document.createElement("div");
        piece.className = "confetti";
        piece.style.left = Math.random() * 100 + "%";
        piece.style.background = PARTY_COLORS[i % PARTY_COLORS.length];
        piece.style.animationDuration = 2.5 + Math.random() * 2.5 + "s";
        piece.style.animationDelay = Math.random() * 1.5 + "s";
        fx.appendChild(piece);
    }

    setTimeout(clearFx, 9000);
}

function startRain() {
    for (let i = 0; i < 30; i++) {
        const drop = document.createElement("div");
        drop.className = "drop";
        drop.textContent = "💧";
        drop.style.left = Math.random() * 100 + "%";
        drop.style.animationDuration = 1.8 + Math.random() * 1.8 + "s";
        drop.style.animationDelay = Math.random() * 2 + "s";
        fx.appendChild(drop);
    }
    setTimeout(clearFx, 6000);
}

/* floating X / O decorations */
(function buildWelcomeDecor() {
    const items = [
        { t: "X", c: "#ffb020" }, { t: "O", c: "#00e5ff" },
        { t: "X", c: "#ff3cac" }, { t: "O", c: "#7a5cff" }
    ];

    for (let i = 0; i < 22; i++) {
        const item = items[i % items.length];
        const deco = document.createElement("span");
        deco.className = "float-deco";
        deco.textContent = item.t;
        deco.style.color = item.c;
        deco.style.textShadow = `0 0 14px ${item.c}`;
        deco.style.left = Math.random() * 100 + "%";
        deco.style.fontSize = 22 + Math.random() * 40 + "px";
        deco.style.animationDuration = 7 + Math.random() * 8 + "s";
        deco.style.animationDelay = -Math.random() * 12 + "s";
        deco.style.opacity = 0.55;
        welcome.appendChild(deco);
    }
})();

/* ================= WINNING LINE ================= */
const LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

function hideWinLine() {
    clearTimeout(lineTimer);
    winLine.classList.remove("show", "line-x", "line-o");
}

function drawWinLine() {
    if (!gameState) return;

    const b = gameState.board;
    const line = LINES.find(([a, c, d]) => b[a] && b[a] === b[c] && b[a] === b[d]);
    if (!line) return;

    const boardRect = board.getBoundingClientRect();
    const first = cells[line[0]].getBoundingClientRect();
    const last = cells[line[2]].getBoundingClientRect();

    const x1 = first.left + first.width / 2 - boardRect.left;
    const y1 = first.top + first.height / 2 - boardRect.top;
    const x2 = last.left + last.width / 2 - boardRect.left;
    const y2 = last.top + last.height / 2 - boardRect.top;

    const length = Math.hypot(x2 - x1, y2 - y1) + first.width * 0.65;
    const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;

    winLine.style.left = (x1 + x2) / 2 + "px";
    winLine.style.top = (y1 + y2) / 2 + "px";
    winLine.style.width = length + "px";
    winLine.style.setProperty("--a", angle + "deg");

    winLine.classList.remove("show", "line-x", "line-o");
    void winLine.offsetWidth;
    winLine.classList.add("show", b[line[0]] === "X" ? "line-x" : "line-o");
    sounds.zap();
}

/* ================= NAMES ================= */
function isHumanMode() {
    return gameMode.value === "human";
}

function getNames() {
    if (isHumanMode()) {
        return {
            x: p1Input.value.trim() || "Player 1",
            o: p2Input.value.trim() || "Player 2"
        };
    }
    return { x: "Human", o: "Robot" };
}

function renderNames() {
    const human = isHumanMode();
    const n = getNames();

    namesBox.classList.toggle("hidden", !human);
    algoBox.classList.toggle("hidden", human);
    tagline.textContent = human ? "Two Players, One Board!" : "Can You Beat The Robot?";

    humanPic.innerHTML = AVATARS.boy;
    robotPic.innerHTML = human ? AVATARS.girl : AVATARS.robot;
    resultHuman.innerHTML = AVATARS.boy;
    resultRobot.innerHTML = human ? AVATARS.girl : AVATARS.robot;

    humanName.textContent = n.x;
    robotName.textContent = n.o;

    if (human) {
        humanSub.textContent = p1Input.value.trim() ? "Player 1" : "Human";
        robotSub.textContent = p2Input.value.trim() ? "Player 2" : "Human";
    } else {
        humanSub.textContent = "";
        robotSub.textContent = "";
    }
}

function onNameTyping() {
    renderNames();
    if (gameState && gameState.status === "playing") updateGameInfo();
}

p1Input.addEventListener("input", onNameTyping);
p2Input.addEventListener("input", onNameTyping);

/* ================= RESULT POPUP ================= */
function showResult() {
    const n = getNames();
    const nameOf = s => (s === "X" ? n.x : n.o);

    resultCard.classList.remove("win", "lose");

    if (gameState.status === "draw") {
        resultEmoji.textContent = "🤝";
        resultTitle.textContent = "It's a Draw!";
        resultText.textContent = "Great match! Nobody wins this time.";
        sounds.draw();
        speak("It's a draw! Well played, both of you.");

    } else if (isHumanMode()) {
        resultEmoji.textContent = "🏆";
        resultTitle.textContent = `${nameOf(gameState.winner)} Wins!`;
        resultText.textContent = "Congratulations! Well played, both of you.";
        resultCard.classList.add("win");
        sounds.win();
        launchBalloons();
        speak(`${nameOf(gameState.winner)} wins! Congratulations!`);

    } else if (gameState.winner === "X") {
        resultEmoji.textContent = "🎉";
        resultTitle.textContent = "Congratulations!";
        resultText.textContent = "You beat the robot. Amazing!";
        resultCard.classList.add("win");
        sounds.win();
        launchBalloons();
        speak("Congratulations! You beat the robot!");

    } else {
        resultEmoji.textContent = "😢";
        resultTitle.textContent = "Oh no! You lost";
        resultText.textContent = "The robot won this time. Want to try again?";
        resultCard.classList.add("lose");
        sounds.lose();
        startRain();
        speak("Ha ha! I win this time. Want to try again?", "robot");
    }

    result.classList.remove("hidden");
}

function hideResult() {
    clearTimeout(resultTimer);
    result.classList.add("hidden");
    clearFx();
}

/* ================= API ================= */
async function postJSON(url, body) {
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Something went wrong.");
    return data;
}

async function startNewGame() {
    if (isRequesting) return;

    isRequesting = true;
    newGameButton.disabled = true;
    hideResult();
    hideWinLine();
    renderNames();

    try {
        gameState = await postJSON("/api/new-game", {
            mode: gameMode.value,
            algorithm: algorithm.value
        });

        cells.forEach(cell => { cell.textContent = ""; });
        updateGameInfo();
    } catch (error) {
        messageText.textContent = error.message;
    } finally {
        isRequesting = false;
        newGameButton.disabled = false;
        updateBoard();
    }
}

async function makeMove(position) {
    if (isRequesting || !gameState) return;
    if (gameState.status !== "playing") return;
    if (gameState.board[position] !== "") return;

    isRequesting = true;

    if (gameState.mode === "ai") {
        gameInfo.classList.add("thinking");
        statusText.textContent = "Robot's Turn";
        messageText.textContent = "Robot is thinking... 🤖";
        robotCard.classList.add("active");
        humanCard.classList.remove("active");
    }
    updateBoard();

    if (gameState.mode === "ai") sounds.think();

    try {
        gameState = await postJSON("/api/move", { position });
    } catch (error) {
        messageText.textContent = error.message;
    } finally {
        isRequesting = false;
        gameInfo.classList.remove("thinking");
        updateBoard();
        if (gameState) updateGameInfo();
    }
}

/* ================= UI ================= */
function updateBoard() {
    if (!gameState) return;

    let newMarks = 0;

    cells.forEach((cell, index) => {
        const value = gameState.board[index];
        const wasEmpty = cell.textContent === "";

        cell.textContent = value;
        cell.classList.remove("mark-x", "mark-o");

        cell.disabled =
            isRequesting ||
            value !== "" ||
            gameState.status !== "playing";

        if (value === "X") cell.classList.add("mark-x");
        if (value === "O") cell.classList.add("mark-o");

        if (value !== "" && wasEmpty) {
            cell.classList.remove("pop");
            void cell.offsetWidth;
            cell.classList.add("pop");

            sounds[value](newMarks * 0.25);
            newMarks++;
        }
    });
}

function updateGameInfo() {
    const n = getNames();
    const nameOf = s => (s === "X" ? n.x : n.o);

    gameInfo.classList.remove("finished");
    humanCard.classList.remove("active");
    robotCard.classList.remove("active");

    if (gameState.status === "won") {
        statusText.textContent = `${nameOf(gameState.winner)} Wins!`;
        messageText.textContent = "Congratulations! 🎉";
        gameInfo.classList.add("finished");
        (gameState.winner === "X" ? humanCard : robotCard).classList.add("active");

        lineTimer = setTimeout(drawWinLine, 400);
        resultTimer = setTimeout(showResult, 1500);
        return;
    }

    if (gameState.status === "draw") {
        statusText.textContent = "It's a Draw!";
        messageText.textContent = "Good game! Try again.";
        gameInfo.classList.add("finished");
        resultTimer = setTimeout(showResult, 900);
        return;
    }

    const turnX = gameState.current_player === "X";
    (turnX ? humanCard : robotCard).classList.add("active");

    if (gameState.mode === "ai") {
        statusText.textContent = turnX ? "Your Turn" : "Robot's Turn";
        messageText.textContent = "Choose a box to make your move!";
    } else {
        statusText.textContent = `${nameOf(gameState.current_player)}'s Turn`;
        messageText.textContent = `${nameOf(gameState.current_player)}, choose a box!`;
    }
}

/* ================= EVENTS ================= */
cells.forEach(cell => {
    cell.addEventListener("click", () => makeMove(Number(cell.dataset.position)));
});

newGameButton.addEventListener("click", () => {
    sounds.click();
    speak("New game! Good luck.");
    startNewGame();
});

playAgainButton.addEventListener("click", () => {
    sounds.click();
    speak("Let's play again!");
    startNewGame();
});

gameMode.addEventListener("change", startNewGame);
algorithm.addEventListener("change", startNewGame);

startButton.addEventListener("click", () => {
    startButton.disabled = true;

    getAudio();
    sounds.welcomeBig();
    speak("Welcome to Tic Tac Toe! Let's play!");
    speak("Hi there! I'm Robo. Think you can beat me?", "robot", true);
    welcomeCard.classList.add("party");
    launchBalloons(24);

    setTimeout(() => {
        welcome.classList.add("leaving");
        setTimeout(() => welcome.classList.add("hidden"), 600);
    }, 2800);
});

fillAvatars();
renderNames();
startNewGame();