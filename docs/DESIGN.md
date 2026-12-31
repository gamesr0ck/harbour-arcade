# Harbour Arcade: design

This document explains what the Harbour Arcade is trying to be, the rules every game follows, and the choices behind the code. The code layout itself is in [ARCHITECTURE.md](ARCHITECTURE.md).

## What it is

Harbour Arcade grew out of Tide Climb, a single climbing game, into a small arcade: one hub with a climber you dress up, and around 80 short games that all pay out the same gold. Gold buys cosmetics and upgrades, upgrades make you better in every game, and a level, trophies, daily challenges, quests and chests give reasons to come back. It is made for a young player, so everything is tappable, quick to start and forgiving.

## Goals

1. **One progression, many games.** Every game feeds the same gold, XP and trophies, and every upgrade and cosmetic shows up across games. A new game should feel like part of the arcade, not a separate toy.
2. **Short sessions.** Most rounds last 30 to 90 seconds. Long games (Island Quest, Seaside Town, Reef Base Escape) save progress so they can be played in short sittings too.
3. **Playable anywhere.** Works by opening a file, on desktop and phones, with a keyboard, a mouse or a touch screen. No install, no account, no network needed after the fonts load.
4. **Original content.** Games may borrow a genre (racing, hockey, match-3, quiz-to-earn) but get their own names, look and harbour setting. No copies of existing games.
5. **Easy to keep adding to.** Most of the arcade's growth has come in rounds of "more games, more upgrades, more cosmetics", so adding one of each should take one file or one catalogue entry.

## Core loop

```
pick a game ─> play a short round ─> earn gold + XP (+ trophies, quest progress, chests)
     ^                                              │
     └── spend gold in the shop (coats, hats, faces, pets, upgrades), decorate your home, explore the harbour
```

Gold is earned for doing well, not just for playing: height climbed, stars caught, place in a race. Upgrades give a small edge in every game, so the player feels stronger over time without any single game becoming trivial.

## Principles for every game

- **Same frame, same controls.** Every game runs inside the shell: the same start card, how-to-play intro, pause, results card and on-screen pad. Arrows move, Jump is Space/M/Enter, the `pet` button is X/C. Players learn the controls once.
- **Touch first.** Every game declares its on-screen buttons (`pad`), and those buttons must cover every action. Tap games take taps on the board directly. The pad shows by default and can be hidden from the header.
- **The start card is where choices live.** Modes, board sizes, options, CPU difficulty, two players and math breaks are all pickers on the start card, saved per game, so a game's variety does not need more entries in the game list.
- **CPUs should be beatable and should keep up.** CPU games default to "Match my level": a hidden skill value per game moves up after a win and down after a loss, and the results card says so. "Play for fun" keeps a fixed Easy / Normal / Hard / Super level. Harder CPUs pay more gold.
- **Upgrades reach into games.** Power-ups (manual ones on keys, automatic ones against CPUs, automatic helpers) are shared by every game that opts in, so buying one is useful in many places.
- **No accidental exits.** Results and pause card buttons stay disabled for a moment after they appear, because held keys and quick taps were knocking players out of games. Any new card should keep this.
- **Never lose a save.** New save fields always get defaults so older saves keep loading; a broken frame logs a warning instead of stopping the game.

## Visual and audio style

- A warm harbour at sunset: docks, containers, boats, gulls, crabs. Bold rounded fonts (Lilita One for titles, Nunito for text).
- Everything is drawn in code on canvas, so there are no image files to load or license. Shared helpers give the same textured sand, sea, wood and snow everywhere, and the shell adds light grain, a top light and a vignette to every game so they look like one set.
- Games are side view or top-down. The only 3D view is the walkable harbour on the arcade screen; new games stay 2D.
- Sound effects and music are generated with Web Audio, with separate Sound and Music toggles.
- Themes (Harbour, Space, Jungle, Snow, Candy, Volcano) restyle the whole arcade, rename it and its games ("Ultimate Volcano Escape"), and tint games that don't theme themselves.

## Learning features

- **Math breaks.** A global setting asks a math question every 30 seconds in any single-player game (pausing it) for bonus gold. Games can delay a question when it would be unfair, such as mid-jump.
- **Quiz games.** Shell Quiz Tycoon, Quiz Boat Race and Reef Base Escape are answer-to-earn games with topics (math at three levels, spelling, science, animals, mixed facts, and the player's own questions), a "no math, find the picture" setting, and typed answers in Reef Base Escape.

## Key technical decisions

| Decision | Why |
| --- | --- |
| Plain HTML, CSS and JS with no build | Opens from a file or any static host, nothing to install, easy to publish as an artifact, easy for anyone to read and change |
| One global `Arcade` object, one file per game | Games are independent and can be added or removed by adding a script tag; shared things live in one place |
| Fixed 1/120 s update step | Game physics behave the same on any frame rate, and headless tests can step a game exactly |
| Fixed 360-unit-wide play area | Every game is designed for one width and scales to any screen; only the height varies |
| Everything drawn in code | No asset pipeline, no loading screens, cosmetics can be recoloured and combined freely |
| Single `localStorage` save with defaults | No accounts or servers; merging with defaults keeps old saves working as features are added |
| Shared power-up module | Dozens of power-ups work in dozens of games without each game reimplementing them |
| Adaptive CPU difficulty by default | A young player keeps winning sometimes and losing sometimes, without having to pick a level |
| Tide Climb classic kept untouched in an iframe | The original game stays exactly as it was |

## Trade-offs and known limits

- Game files are written compactly and some are large (Reef Base Escape is over 90 KB). This keeps the file count and load simple but makes them harder to read.
- There is no automated test suite in the repo; games are checked with throwaway Playwright bots against `window.__arc` and each game's `dbg` state.
- Progress lives in one browser. Clearing site data or switching devices starts over.
- All scripts load up front. At the current size this is fine; if the arcade grows a lot, loading game files on demand would be the next step.

## Adding things: checklist

**A new game**
1. Create `js/games/<name>.js` that calls `Arcade.register({...})` (see the contract in ARCHITECTURE.md) and add its `<script>` tag at the end of the games list in `index.html`.
2. List every key it reads in `pad`. Set `topdown:true` if it reads `keys.up`.
3. If it has CPU rivals: add its id to `A.CPU_GAMES` and call `A.tune(RIVALS)` at the top of `create()`; pass `place` to `env.finish`.
4. If upgrades should work in it: set `powers:true` and use `A.makePowers`.
5. Use `A.bgFill` for flat backgrounds; set `themed:true` only if the game handles themes itself.
6. Add its row to the README games table, and a trophy in `A.TROPHIES` if it deserves one.
7. Give it a stat book. Every new game needs one, and it reads the game's own constants through `A.STATS.<id>`, never a copy (see "Every new game needs a stat book" in ARCHITECTURE.md).

**A new upgrade:** add it to `A.UPG` (cost array length is the max level), add its number to `A.stats()`, and if it acts inside games, add its logic to `A.makePowers`. Manual powers also need a key and pad button in `shell.js`.

**A new cosmetic:** add it to `A.HATS`, `A.FACES`, `A.BODIES` or `A.PETS` in `core.js` (check the id isn't already used). A new coat pattern needs an entry in the hub's background map; a new pet needs trick and move entries in `extras.js`.
