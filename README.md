# Harbour Arcade

A small browser arcade built around Tide Climb. Pick a game, earn gold by playing well, then spend it on hats and upgrades for your climber. Progress is saved in the browser (localStorage key `harbour-arcade-v1`).

## Play

Open `index.html` in any modern browser. No build step or dependencies. Keyboard on desktop; on-screen buttons on phones.

## Games

| Game | What you do | Gold |
| --- | --- | --- |
| Clock Climb | 60-second race up a fixed stack of containers against three CPU climbers (Pip, Marlo, Juno). Highest climber at time-up wins. | Half your height in metres, plus 40 / 25 / 15 / 5 for 1st to 4th |
| Rooftop Dash | Auto-runner across warehouse roofs. Jump gaps and chimneys, grab coins. | 1 per coin, plus 1 per 20 m |
| Starfall Pier | Catch falling stars in your net, dodge anchors. 3 lives. | Half your star score |
| Raft Rumble | Top-down bumper brawl on a shrinking raft against three CPUs. Last one dry wins. | 12 per knockout, plus 40 / 22 / 12 / 4 for 1st to 4th |
| Tide Climb classic | The original game, unchanged, in `classic/index.html`. | none |

## Upgrades and avatar

- **Spring boots**: higher jumps (and stronger raft dash), +7% per level.
- **Quick laces**: faster movement, +7% per level.
- **Lucky charm**: +15% gold per level.
- Eight coat colours are free; hats cost 30 to 250 gold.

## Layout

- `index.html`: the hub and game screen.
- `css/arcade.css`: styles.
- `js/core.js`: save data, upgrade costs, avatar and hat drawing.
- `js/shell.js`: game runner (loop, input, pause, results and gold payout).
- `js/hub.js`: locker, game list and upgrade shop.
- `js/games/*.js`: one file per game, each calling `Arcade.register({...})`.
- `classic/index.html`: the original Tide Climb.

CPU difficulty for Clock Climb is in the `RIVALS` table at the top of `js/games/climb.js` (`think` is the pause after each landing, `pace` scales run speed, `err` is the chance of a sloppy jump).
