# Word Surgeon

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/bonzoholda/makefun-word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/bonzoholda/makefun-word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Word Surgeon** — a small, complete, original word game for the
[make.fun bounty "Build a Word Game People Want to Play"](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
The word is in pieces. Stitch it back together.

## The twist

Every word arrives **cut into syllables and scattered**. Read the clue, guess
the word, then click its pieces **in the right order** — a wrong stitch costs
10 points and breaks your streak. No anagrams to unscramble letter by letter:
you operate on whole syllables, so every move is a real decision about the
word's shape, and the clue is the only map you get.

## How to play

- **10 rounds.** 3 easy two-syllable words, then longer ones, ending with a
  five-syllable finale (*hippopotamus*).
- **30 seconds** per word. Beat the clock for a time bonus.
- **Score:** 100 points per word + 10 per second left + 20 per streak.
- **3 hearts.** Run out of time and you lose one.
- **Hint (−25 pts)** reveals the next piece. **Clear** empties your slots, free.

## Controls

- Mouse: click the tiles.
- Keyboard: **1–9** pick a tile, **H** hint, **C** clear, **Enter** start / next / again.

## Run it

Static files, no build step, no network:

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Then open <http://localhost:8080> in desktop Chrome. Or serve `game/`
with any static HTTP server and open `index.html`.

## Layout

```
game/
  index.html        page shell + all styling (system fonts only)
  src/
    words.js        the word list: syllable pieces + one-line clues
    shuffle.js      seeded random + shuffle
    game.js         the rules: rounds, score, hearts, streak, timer
    render.js       everything the player sees
    main.js         boot, input, timer loop, ?shot= screenshot states
main.ts             hands game/ + screenshots/ in as the entry (dossier)
screenshots/       1-start, 2-play, 3-end — real renders of the game
serve.ts            tiny static server for local play
```

Screenshots use `?shot=start|play|end&seed=1` for deterministic states.

## License

MIT — see [LICENSE](LICENSE).
