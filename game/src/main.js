// main.js — the boot and the input. One job: wire the Game to the page.
// It starts the game, runs the one-second timer, routes mouse and keyboard
// to the game, and re-renders after every change. It also honours the
// ?shot= query the screenshots use: ?shot=start shows the title screen,
// ?shot=play a round in progress, ?shot=end the final scoreboard.

import { Game } from "./game.js";
import { render } from "./render.js";

const root = document.getElementById("app");
const game = new Game();
window.__game = game; // for automated testing; harmless in play

function roundOver() {
  if (game.screen !== "playing") return true;
  return game.pickedWord === game.word.word || game.revealedWord !== "";
}

function refresh() {
  render(game, root);
}

game.onChange = refresh;

function startGame() {
  const seed = (Date.now() % 100000) + 1;
  game.start(seed);
  refresh();
}

function nextRound() {
  game.nextRound();
  refresh();
}

root.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  if (action === "start") startGame();
  else if (action === "tile") {
    game.pickTile(Number(el.dataset.index));
    refresh();
  } else if (action === "hint") {
    game.hint();
    refresh();
  } else if (action === "clear") {
    game.clearPicks();
    refresh();
  } else if (action === "next") nextRound();
});

document.addEventListener("keydown", (event) => {
  if (game.screen === "start" && event.key === "Enter") {
    startGame();
    return;
  }
  if (game.screen === "end" && event.key === "Enter") {
    startGame();
    return;
  }
  if (game.screen !== "playing") return;
  if (event.key === "Enter" && roundOver()) {
    nextRound();
    return;
  }
  if (/^[1-9]$/.test(event.key)) {
    const i = Number(event.key) - 1;
    if (i < game.tiles.length && !roundOver()) {
      game.pickTile(i);
      refresh();
    }
    return;
  }
  if (event.key === "h" || event.key === "H") {
    if (!roundOver()) {
      game.hint();
      refresh();
    }
    return;
  }
  if (event.key === "c" || event.key === "C") {
    if (!roundOver()) {
      game.clearPicks();
      refresh();
    }
  }
});

// One second of play: the round timer, frozen once the round is over.
setInterval(() => {
  if (game.screen === "playing" && !roundOver()) {
    game.tick();
    refresh();
  }
}, 1000);

// ---- screenshot states: deterministic demo renders of the real screens ----
const params = new URLSearchParams(location.search);
const shot = params.get("shot");
const seed = Number(params.get("seed") || "1");

if (shot === "play") {
  // A round in progress: the first piece stitched, the rest still to place.
  game.start(seed);
  const firstPiece = game.word.parts[0];
  const idx = game.tiles.findIndex((t) => !t.used && t.text === firstPiece);
  if (idx !== -1) game.pickTile(idx);
  game.timeLeft = 18;
  game.score = 120;
  game.streak = 2;
  game.bestStreak = 2;
  refresh();
} else if (shot === "end") {
  // The final scoreboard after a finished game.
  game.start(seed);
  game.screen = "end";
  game.reason = "finished";
  game.score = 1840;
  game.solved = 9;
  game.bestStreak = 6;
  game.correctPicks = 27;
  game.wrongPicks = 3;
  game.hintsUsed = 2;
  refresh();
} else {
  refresh();
}
