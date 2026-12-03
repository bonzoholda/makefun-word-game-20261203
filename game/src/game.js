// game.js — the state machine of Word Surgeon. One job: the rules.
// It knows nothing about the DOM: it holds the round, the score, the hearts,
// the streak and the timer, and answers every move with what happened.

import { pickGameWords } from "./words.js";
import { makeRng, shuffled } from "./shuffle.js";

export const ROUNDS_PER_GAME = 10;
export const SECONDS_PER_ROUND = 30;
export const MAX_HEARTS = 3;
export const POINTS_PER_WORD = 100;
export const POINTS_PER_SECOND_LEFT = 10;
export const POINTS_PER_STREAK = 20;
export const WRONG_TILE_COST = 10;
export const HINT_COST = 25;

export class Game {
  constructor() {
    this.screen = "start"; // start | playing | end
    this.words = [];
    this.round = 0; // 0-based index into words
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.hearts = MAX_HEARTS;
    this.solved = 0;
    this.timeLeft = SECONDS_PER_ROUND;
    this.tiles = []; // { text, used, wrong } — shuffled syllable pieces
    this.picks = []; // indexes into tiles, in the order the player picked them
    this.message = "";
    this.messageKind = ""; // "" | "good" | "bad" | "info"
    this.lastGain = 0;
    this.correctPicks = 0;
    this.wrongPicks = 0;
    this.hintsUsed = 0;
    this.revealedWord = ""; // set when a round ends unsolved
    this.reason = ""; // why the game ended: "out of hearts" | "finished"
    this.rng = makeRng(1);
    this.onChange = null; // set by main.js: called when a transient state clears
  }

  /** Begin a fresh game. seed picks the word set and the tile order. */
  start(seed = 1) {
    this.rng = makeRng(seed);
    this.words = pickGameWords(this.rng);
    this.round = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.hearts = MAX_HEARTS;
    this.solved = 0;
    this.correctPicks = 0;
    this.wrongPicks = 0;
    this.hintsUsed = 0;
    this.reason = "";
    this.screen = "playing";
    this.beginRound();
  }

  get word() {
    return this.words[this.round];
  }

  get roundNumber() {
    return this.round + 1;
  }

  get isOver() {
    return this.screen === "end";
  }

  /** Deal the current round's tiles: the word's syllables, shuffled. */
  beginRound() {
    this.timeLeft = SECONDS_PER_ROUND;
    this.picks = [];
    this.message = "Stitch the pieces back in order!";
    this.messageKind = "info";
    this.lastGain = 0;
    this.revealedWord = "";
    this.tiles = shuffled(
      this.word.parts.map((text) => ({ text, used: false, wrong: false })),
      this.rng,
    );
  }

  /** The word the player's picks spell so far. */
  get pickedWord() {
    return this.picks.map((i) => this.tiles[i].text).join("");
  }

  /** Pick tile i. Returns "right" | "wrong" | "solved" | "ignored". */
  pickTile(i) {
    if (this.screen !== "playing") return "ignored";
    const tile = this.tiles[i];
    if (!tile || tile.used) return "ignored";
    // The pick is right when it is the word's next syllable in order.
    // (A plain prefix check would lie: "e" is a prefix of "elephant", but
    // the first piece is "el" — a wrong first pick must stay wrong.)
    const next = this.word.parts[this.picks.length];
    if (tile.text === next) {
      tile.used = true;
      this.picks.push(i);
      this.correctPicks++;
      if (this.picks.length === this.word.parts.length) return this.solveRound();
      this.message = `Good stitch — "${tile.text}" fits!`;
      this.messageKind = "good";
      this.lastGain = 0;
      return "right";
    }
    tile.wrong = true;
    this.wrongPicks++;
    this.streak = 0;
    this.score = Math.max(0, this.score - WRONG_TILE_COST);
    this.message = `"${tile.text}" doesn't fit there — −${WRONG_TILE_COST} pts, streak lost!`;
    this.messageKind = "bad";
    this.lastGain = -WRONG_TILE_COST;
    // The shake flag clears itself; render reads it once.
    setTimeout(() => {
      tile.wrong = false;
      if (this.onChange) this.onChange();
    }, 450);
    return "wrong";
  }

  /** Empty the answer slots, freeing the tiles. Free, no penalty. */
  clearPicks() {
    if (this.screen !== "playing") return;
    for (const i of this.picks) this.tiles[i].used = false;
    this.picks = [];
    this.message = "Slots cleared — try a new order.";
    this.messageKind = "info";
    this.lastGain = 0;
  }

  /** Reveal the next correct piece for a price. Returns true when it helped. */
  hint() {
    if (this.screen !== "playing") return false;
    if (this.picks.length >= this.word.parts.length) return false;
    const piece = this.word.parts[this.picks.length];
    const tileIndex = this.tiles.findIndex((t) => !t.used && t.text === piece);
    if (tileIndex === -1) return false;
    this.score = Math.max(0, this.score - HINT_COST);
    this.hintsUsed++;
    this.tiles[tileIndex].used = true;
    this.picks.push(tileIndex);
    if (this.pickedWord === this.word.word) {
      this.solveRound(true);
      return true;
    }
    this.message = `Hint: "${piece}" goes next — −${HINT_COST} pts.`;
    this.messageKind = "info";
    this.lastGain = -HINT_COST;
    return true;
  }

  /** One second of the round timer. Call from the main loop. */
  tick() {
    if (this.screen !== "playing") return;
    this.timeLeft -= 1;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.failRound("Time's up!");
    }
  }

  /** The word is complete: score it and move on. */
  solveRound(byHint = false) {
    const timeBonus = this.timeLeft * POINTS_PER_SECOND_LEFT;
    const streakBonus = this.streak * POINTS_PER_STREAK;
    const gain = POINTS_PER_WORD + timeBonus + streakBonus;
    this.score += gain;
    this.lastGain = gain;
    this.solved++;
    this.streak++;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    this.message = byHint
      ? `Word complete! +${gain} pts (hint helped).`
      : `Word complete! +${gain} pts (${POINTS_PER_WORD} base + ${timeBonus} time + ${streakBonus} streak).`;
    this.messageKind = "good";
    return "solved";
  }

  /** The round is lost: lose a heart, show the word, move on. */
  failRound(why) {
    this.hearts -= 1;
    this.streak = 0;
    this.revealedWord = this.word.word;
    this.message = `${why} The word was "${this.word.word}".`;
    this.messageKind = "bad";
    this.lastGain = 0;
    if (this.hearts <= 0) {
      this.reason = "out of hearts";
      this.screen = "end";
    }
  }

  /** Advance after a solved or failed round. */
  nextRound() {
    if (this.screen === "end") return;
    this.round++;
    if (this.round >= ROUNDS_PER_GAME) {
      this.reason = "finished";
      this.screen = "end";
      return;
    }
    this.beginRound();
  }

  get accuracy() {
    const total = this.correctPicks + this.wrongPicks;
    return total === 0 ? 100 : Math.round((this.correctPicks / total) * 100);
  }
}
