"use strict";

// ===================================
// MIDNIGHT LINE — STATION 09
// ===================================

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const home = document.getElementById("home");
const gameScreen = document.getElementById("gameScreen");
const startBtn = document.getElementById("startBtn");
const dialogue = document.getElementById("dialogue");
const speakerEl = document.getElementById("speaker");
const dialogueText = document.getElementById("dialogueText");
const choicesEl = document.getElementById("choices");
const continueBtn = document.getElementById("continueBtn");
const ending = document.getElementById("ending");
const prompt = document.getElementById("prompt");
const objectiveEl = document.getElementById("objective");
const inventoryEl = document.getElementById("inventory");
const clockEl = document.getElementById("gameClock");
const toastEl = document.getElementById("toast");

// Check that HTML and JS match
if (!canvas || !startBtn || !home || !gameScreen) {
  alert("Midnight Line: Something is missing in Index.html");
  throw new Error("Missing game elements");
}

const player = {
  x: 480,
  y: 325,
  speed: 2.6
};

const pressed = {};

const state = {
  started: false,
  talking: false,
  ended: false,
  key: false,
  gear: false,
  ticket: false,
  passenger: false,
  choice: "",
  frame: 0,
  time: 0,
  toast: 0
};

const things = [
  { id: "lamp", x: 170, y: 230, name: "LAMP" },
  { id: "clock", x: 370, y: 175, name: "CLOCK" },
  { id: "machine", x: 650, y: 230, name: "TICKET MACHINE" },
  { id: "passenger", x: 750, y: 340, name: "PASSENGER" },
  { id: "train", x: 875, y: 230, name: "TRAIN" }
];

// -----------------------------------
// UI
// -----------------------------------

function showToast(text) {
  toastEl.textContent = text;
  toastEl.style.display = "block";
  state.toast = 150;
}

function updateObjective() {
  if (!state.key) {
    objectiveEl.textContent = "Investigate the flickering lamp.";
  } else if (!state.gear) {
    objectiveEl.textContent = "Repair the station clock.";
  } else if (!state.ticket) {
    objectiveEl.textContent = "Print a ticket.";
  } else if (!state.passenger) {
    objectiveEl.textContent = "Help the waiting passenger.";
  } else {
    objectiveEl.textContent = "Board the last train.";
  }
}

function updateInventory() {
  let list = [];
  if (state.key) list.push("Brass Key");
  if (state.gear) list.push("Clock Gear");
  if (state.ticket) list.push("Blank Ticket");

  inventoryEl.textContent = list.length ? list.join(" / ") : "Empty";
}

function say(name, text, options = []) {
  state.talking = true;
  speakerEl.textContent = name;
  dialogueText.textContent = text;
  choicesEl.innerHTML = "";

  dialogue.classList.remove("hidden");

  options.forEach(option => {
    const b = document.createElement("button");
    b.textContent = option.text;

    b.addEventListener("click", () => {
      option.action();
    });

    choicesEl.appendChild(b);
  });

  continueBtn.style.display = options.length ? "none" : "inline-block";
}

function closeTalk() {
  dialogue.classList.add("hidden");
  state.talking = false;
  choicesEl.innerHTML = "";
}

continueBtn.addEventListener("click", closeTalk);

// -----------------------------------
// Start game
// -----------------------------------

function startGame() {
  if (state.started) return;

  state.started = true;
  home.classList.add("hidden");
  gameScreen.classList.remove("hidden");

  updateObjective();
  updateInventory();

  say(
    "NIGHT SUPERVISOR",
    "Welcome to Station 09.\n\nThe last train has stopped arriving. Nobody knows why.\n\nCheck the lamp, clock, ticket machine, and the passenger. Use E when you are near something."
  );
}

startBtn.addEventListener("click", startGame);

// -----------------------------------
// Interactions
// -----------------------------------

function getNearest() {
  let found = null;
  let distance = 55;

  for (const t of things) {
    const d = Math.hypot(player.x - t.x, player.y - t.y);
    if (d < distance) {
      found = t;
      distance = d;
    }
  }

  return found;
}

function interact(t) {
  if (!t) return;

  if (t.id === "lamp") {
    if (!state.key) {
      state.key = true;
      updateInventory();
      updateObjective();

      say(
        "FLICKERING LAMP",
        "You notice something beneath the lamp's rusty base.\n\nA small brass key. It feels strangely warm.",
        [{ text: "TAKE THE KEY", action: closeTalk }]
      );
    } else {
      say("FLICKERING LAMP", "The lamp buzzes softly. Shadows move along the wall.");
    }
  }

  if (t.id === "clock") {
    if (!state.key) {
      say("STATION CLOCK", "The clock is locked. You need something to open its casing.");
    } else if (!state.gear) {
      state.gear = true;
      updateInventory();
      updateObjective();

      say(
        "STATION CLOCK",
        "The key opens the clock.\n\nInside, you find a silver gear. The clock begins to tick for the first time in years.",
        [{ text: "TAKE THE GEAR", action: closeTalk }]
      );
    } else {
      say("STATION CLOCK", "12:00. The second hand is moving. The minute hand isn't.");
    }
  }

  if (t.id === "machine") {
    if (!state.gear) {
      say("TICKET MACHINE", "The ticket machine is broken. A missing component seems to fit inside.");
    } else if (!state.ticket) {
      state.ticket = true;
      updateInventory();
      updateObjective();

      say(
        "TICKET MACHINE",
        "You fit the gear inside. The machine hums, then prints a blank ticket.\n\nThere is no destination written on it.",
        [{ text: "TAKE TICKET", action: closeTalk }]
      );
    } else {
      say("TICKET MACHINE", "A message glows on the display: ONE TICKET PRINTED.");
    }
  }

  if (t.id === "passenger") {
    if (!state.ticket) {
      say(
        "QUIET PASSENGER",
        "A stranger in a dark coat watches the empty tracks.\n\n\"This station has forgotten where it is going.\""
      );
    } else if (!state.passenger) {
      say(
        "QUIET PASSENGER",
        "\"A blank ticket? Perhaps it is waiting for you to decide.\"",
        [
          {
            text: "GO HOME",
            action: () => {
              state.choice = "home";
              state.passenger = true;
              updateObjective();
              say("PASSENGER", "\"Then go home. There is no shame in knowing where you belong.\"", [
                { text: "CONTINUE", action: closeTalk }
              ]);
            }
          },
          {
            text: "THE UNKNOWN",
            action: () => {
              state.choice = "unknown";
              state.passenger = true;
              updateObjective();
              say("PASSENGER", "\"The unknown, then. Perhaps the journey is the answer.\"", [
                { text: "CONTINUE", action: closeTalk }
              ]);
            }
          }
        ]
      );
    } else {
      say("PASSENGER", "\"The train is waiting for you now.\"");
    }
  }

  if (t.id === "train") {
    if (!state.passenger) {
      say("LAST TRAIN", "The doors are locked.\n\nYou still have unfinished business on the platform.");
    } else {
      say("LAST TRAIN", "The carriage doors open. Warm light spills onto the platform.", [
        {
          text: "GO HOME",
          action: () => endGame(
            "A LIGHT IN THE WINDOW",
            "You board the train home. As the station disappears, the clock finally moves forward.\n\nPerhaps some journeys are about finding your way back."
          )
        },
        {
          text: "THE UNKNOWN",
          action: () => endGame(
            "BEYOND THE MAP",
            "You step aboard. The train passes through a landscape you have never seen.\n\nThe sky slowly fills with unfamiliar stars. Somewhere ahead, another station is waiting."
          )
        }
      ]);
    }
  }
}

function endGame(title, message) {
  state.ended = true;
  closeTalk();

  document.getElementById("endingTitle").textContent = title;
  document.getElementById("endingText").textContent = message;

  ending.classList.remove("hidden");
}

document.getElementById("restartBtn").addEventListener("click", () => {
  location.reload();
});

// -----------------------------------
// Keyboard
// -----------------------------------

window.addEventListener("keydown", e => {
  const k = e.key.toLowerCase();

  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
    e.preventDefault();
  }

  pressed[k] = true;

  if (k === "e" && state.started && !state.talking && !state.ended) {
    interact(getNearest());
  }
});

window.addEventListener("keyup", e => {
  pressed[e.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
  Object.keys(pressed).forEach(k => pressed[k] = false);
});

// -----------------------------------
// Game drawing
// -----------------------------------

function box(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function drawScene() {
  // Background
  box(0, 0, 960, 540, "#111522");
  box(0, 80, 960, 290, "#202637");
  box(0, 370, 960, 75, "#37313a");
  box(0, 445, 960, 95, "#10151d");

  // Wall divisions
  for (let x = 30; x < 960; x += 100) {
    box(x, 100, 3, 240, "#333949");
    box(x + 12, 110, 70, 2, "#282e3b");
  }

  // Tile floor
  for (let x = 0; x < 960; x += 50) box(x, 370, 2, 75, "#49424a");
  for (let y = 380; y < 445; y += 20) box(0, y, 960, 1, "#49424a");

  // Track
  box(0, 445, 960, 8, "#d1a567");
  box(0, 465, 960, 75, "#0b0f17");
  box(0, 480, 960, 3, "#55515a");
  box(0, 515, 960, 3, "#55515a");

  for (let x = 0; x < 960; x += 42) box(x, 474, 7, 40, "#35343b");

  // Ceiling lights
  for (let x = 100; x < 960; x += 240) {
    box(x, 85, 65, 5, "#d1b078");
    box(x + 5, 90, 55, 2, "#a88b60");
  }

  // Station sign
  box(330, 92, 300, 38, "#131824");
  box(330, 92, 300, 2, "#d1a567");
  box(330, 128, 300, 2, "#d1a567");
  ctx.fillStyle = "#e2c58c";
  ctx.font = "14px monospace";
  ctx.textAlign = "center";
  ctx.fillText("STATION 09", 480, 116);

  // Lamp
  box(155, 195, 30, 10, "#494550");
  box(167, 205, 7, 48, "#55525a");
  box(148, 253, 42, 6, "#44404b");
  box(160, 182, 22, 14, "#d1b27b");
  box(164, 185, 14, 9, "#ffe0a1");

  // Clock
  box(350, 145, 60, 62, "#4b4650");
  box(355, 150, 50, 52, "#d5bc87");
  ctx.fillStyle = "#e3d2a6";
  ctx.beginPath();
  ctx.arc(380, 176, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#38323c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(380, 176);
  ctx.lineTo(380, 160);
  ctx.moveTo(380, 176);
  ctx.lineTo(390, 176);
  ctx.stroke();

  // Ticket machine
  box(625, 180, 52, 102, "#515360");
  box(631, 187, 40, 85, "#292d39");
  box(635, 195, 32, 19, "#9c896b");
  box(640, 230, 20, 11, "#d1a567");
  box(636, 255, 30, 8, "#171b25");

  // Passenger
  box(738, 296, 26, 28, "#282431");
  box(735, 320, 32, 47, "#393541");
  box(740, 362, 10, 23, "#292630");
  box(757, 362, 10, 23, "#292630");
  box(741, 304, 20, 3, "#60566a");
  box(743, 307, 3, 3, "#d3b579");
  box(755, 307, 3, 3, "#d3b579");

  // Train
  box(830, 125, 105, 110, "#363c4b");
  box(836, 132, 93, 96, "#242b38");
  box(842, 138, 32, 33, "#b4ac9d");
  box(880, 138, 32, 33, "#b4ac9d");
  box(838, 177, 90, 5, "#c69d67");
  box(843, 191, 20, 20, "#e2c68e");
  box(886, 191, 20, 20, "#e2c68e");

  // Player
  box(player.x - 12, player.y + 20, 24, 5, "#101016");
  box(player.x - 8, player.y - 17, 16, 6, "#29232b");
  box(player.x - 10, player.y - 12, 20, 14, "#d2aa87");
  box(player.x - 5, player.y - 5, 3, 3, "#24242c");
  box(player.x + 3, player.y - 5, 3, 3, "#24242c");
  box(player.x - 12, player.y + 1, 24, 22, "#596276");
  box(player.x - 3, player.y + 1, 6, 22, "#343b4b");
  box(player.x - 9, player.y + 22, 7, 10, "#282d39");
  box(player.x + 2, player.y + 22, 7, 10, "#282d39");

  // Interaction prompt
  const nearest = getNearest();
  if (state.started && !state.talking && nearest) {
    prompt.style.display = "block";
    prompt.textContent = "E  ·  " + nearest.name;
  } else {
    prompt.style.display = "none";
  }
}

// -----------------------------------
// Update
// -----------------------------------

function update() {
  if (!state.started || state.talking || state.ended) return;

  let dx = 0;
  let dy = 0;

  if (pressed["w"] || pressed["arrowup"]) dy -= 1;
  if (pressed["s"] || pressed["arrowdown"]) dy += 1;
  if (pressed["a"] || pressed["arrowleft"]) dx -= 1;
  if (pressed["d"] || pressed["arrowright"]) dx += 1;

  if (dx && dy) {
    dx *= 0.7071;
    dy *= 0.7071;
  }

  player.x += dx * player.speed;
  player.y += dy * player.speed;

  player.x = Math.max(30, Math.min(930, player.x));
  player.y = Math.max(140, Math.min(425, player.y));

  state.frame++;

  if (state.frame % 3600 === 0) {
    state.time++;
    clockEl.textContent = "12:" + String(state.time).padStart(2, "0") + " AM";
  }
}

function loop() {
  update();
  drawScene();

  if (state.toast > 0) {
    state.toast--;
    if (state.toast === 0) toastEl.style.display = "none";
  }

  requestAnimationFrame(loop);
}

// -----------------------------------
// Boot
// -----------------------------------

updateObjective();
updateInventory();
loop();

console.log("Midnight Line is ready.");


whwwhhawhaf