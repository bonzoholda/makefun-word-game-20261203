// render.js — everything the player sees. One job: turn a Game into HTML.
// It never changes the rules; it only shows the state and the feedback.

import { ROUNDS_PER_GAME, SECONDS_PER_ROUND, HINT_COST } from "./game.js";

function hearts(n) {
  return "♥".repeat(n) + "♡".repeat(3 - n);
}

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** The whole screen for the current game state. */
export function render(game, root) {
  if (game.screen === "start") {
    root.innerHTML = `
      <div class="panel start">
        <h1>WORD<br>SURGEON</h1>
        <p class="tagline">The word is in pieces. Stitch it back together.</p>
        <div class="twist">
          <h2>THE TWIST</h2>
          <p>Every word arrives <b>cut into syllables and scattered</b>. Read the
          clue, guess the word, then click its pieces <b>in the right order</b> —
          a wrong stitch costs 10 points and breaks your streak.</p>
        </div>
        <div class="howto">
          <h2>HOW TO PLAY</h2>
          <ul>
            <li><b>10 rounds.</b> 3 easy words, then longer ones, ending with a 5-syllable finale.</li>
            <li><b>30 seconds</b> per word. Beat the clock for a time bonus.</li>
            <li><b>Score:</b> 100 per word + 10 per second left + 20 per streak.</li>
            <li><b>3 hearts.</b> Run out of time and you lose one.</li>
            <li><b>Hint (−${HINT_COST} pts)</b> reveals the next piece. <b>Clear</b> empties your slots, free.</li>
          </ul>
          <h2>CONTROLS</h2>
          <p>Mouse: click the tiles. Keyboard: <b>1–9</b> pick a tile, <b>H</b> hint,
          <b>C</b> clear, <b>Enter</b> start / next / again.</p>
        </div>
        <button class="big" data-action="start">▶ &nbsp;START OPERATING</button>
        <p class="foot">No network, no install — just you and the words.</p>
      </div>`;
    return;
  }

  if (game.screen === "end") {
    const title =
      game.reason === "out of hearts"
        ? "THE PATIENT FLATLINED"
        : "ALL 10 WORDS STITCHED!";
    root.innerHTML = `
      <div class="panel end">
        <h1>${title}</h1>
        <p class="tagline">${game.reason === "out of hearts" ? "Out of hearts — the words got away this time." : "A flawless operation, start to finish."}</p>
        <div class="scoreboard">
          <div class="bigscore">${game.score}<span>POINTS</span></div>
          <div class="stats">
            <div><b>${game.solved}</b><span>words solved</span></div>
            <div><b>${game.bestStreak}</b><span>best streak</span></div>
            <div><b>${game.accuracy}%</b><span>accuracy</span></div>
            <div><b>${game.hintsUsed}</b><span>hints used</span></div>
          </div>
        </div>
        <button class="big" data-action="start">↻ &nbsp;OPERATE AGAIN</button>
        <p class="foot">Tip: a wrong stitch costs 10 points — trust the clue, then stitch.</p>
      </div>`;
    return;
  }

  // ---- playing ----
  const w = game.word;
  const slots = w.parts
    .map((_, k) => {
      const picked = game.picks[k] !== undefined;
      return `<div class="slot${picked ? " filled" : ""}">${picked ? esc(game.tiles[game.picks[k]].text) : ""}</div>`;
    })
    .join("");
  const tiles = game.tiles
    .map((t, i) => {
      const cls = ["tile"];
      if (t.used) cls.push("used");
      if (t.wrong) cls.push("wrong");
      return `<button class="${cls.join(" ")}" data-action="tile" data-index="${i}" ${t.used ? "disabled" : ""}>${esc(t.text)}<span class="key">${i + 1}</span></button>`;
    })
    .join("");
  const solved = game.pickedWord === w.word;
  const failed = game.revealedWord !== "";
  const pct = Math.round((game.timeLeft / SECONDS_PER_ROUND) * 100);
  const gain = game.lastGain > 0 ? `+${game.lastGain}` : game.lastGain < 0 ? `${game.lastGain}` : "";
  root.innerHTML = `
    <div class="panel play">
      <div class="hud">
        <div class="hud-item"><span>SCORE</span><b>${game.score}</b>${gain ? `<em class="gain ${game.lastGain > 0 ? "pos" : "neg"}">${gain}</em>` : ""}</div>
        <div class="hud-item"><span>STREAK</span><b>🔥 ${game.streak}</b></div>
        <div class="hud-item"><span>HEARTS</span><b class="hearts">${hearts(game.hearts)}</b></div>
        <div class="hud-item"><span>ROUND</span><b>${game.roundNumber} / ${ROUNDS_PER_GAME}</b></div>
      </div>
      <div class="timer"><div class="timer-fill${game.timeLeft <= 10 ? " low" : ""}" style="width:${pct}%"></div><span>${game.timeLeft}s</span></div>
      <div class="clue"><span>CLUE</span>${esc(w.clue)}</div>
      <div class="slots">${slots}</div>
      <div class="tiles">${tiles}</div>
      <p class="message ${game.messageKind}">${esc(game.message)}</p>
      <div class="controls">
        <button data-action="hint">💡 Hint (−${HINT_COST})</button>
        <button data-action="clear">↺ Clear</button>
        ${solved || failed ? `<button class="primary" data-action="next">${game.roundNumber >= ROUNDS_PER_GAME ? "See results ▶" : "Next word ▶"}</button>` : ""}
      </div>
      <div class="progress">${Array.from({ length: ROUNDS_PER_GAME }, (_, i) => `<span class="dot${i < game.round ? " done" : i === game.round ? " now" : ""}"></span>`).join("")}</div>
    </div>`;
}
