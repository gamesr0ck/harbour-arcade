# Harbour Arcade: architecture

This document describes how the Harbour Arcade code is put together: the files, the shared `Arcade` object, the save data, the game runner, and the contract every game follows. For the player-facing rules of each game see the [README](../README.md); for why things are the way they are, see [DESIGN.md](DESIGN.md).

## At a glance

- A static site: one `index.html`, one stylesheet, plain JavaScript files loaded with `<script>` tags. No build step, no framework, no dependencies, no server code. Opening `index.html` from disk works.
- Everything hangs off one global, `window.Arcade` (called `A` inside every file). Each file is an IIFE that reads from and adds to `A`.
- All drawing is done on `<canvas>` with the 2D context. All sound is generated with Web Audio at run time (no audio files).
- Progress is a single JSON object, sealed and kept in `localStorage` under `harbour-arcade-v2` (see [Safety](#safety-jssafejs-jslockjs)).
- **Every new game needs a stat book**, and the book reads its numbers from the game's own constants. See [the rule](#every-new-game-needs-a-stat-book).
- 90 games live in `js/games/*.js`, one per file, each calling `Arcade.register({...})`. The original Tide Climb runs unchanged in an iframe from `classic/index.html`.

```
index.html ─┬─ css/arcade.css
            ├─ js/safe.js       sealed saves, cleaning of data from other players (first)
            ├─ js/core.js       state, save, catalogue data, drawing helpers, CPU tuning, powers, trophies, levels
            ├─ js/quiz.js       question banks and quiz UI helpers
            ├─ js/upshop.js     A.upShop: the upgrade screen between levels (Crowd Run, Rock Blaster)
            ├─ js/theme.js      arcade themes (names, colours, per-game recolour)
            ├─ js/games/*.js    90 games, each Arcade.register({...})
            ├─ js/extras.js     sound/music, daily challenge, quests, chests, pet levels, home data, after-game rewards
            ├─ js/shell.js      the game runner
            ├─ js/hub.js        the arcade screen, shop, trophies screen
            ├─ js/home.js       the decoratable home
            ├─ js/world.js      the mainland: places, villagers, festivals, map (used by explore.js)
            ├─ js/cannons.js    the Shop's Cannons tab: special Harbour Defenders towers
            ├─ js/books.js      stat books: enemy and weapon numbers for every game with enemies
            ├─ js/explore.js    the walkable 3D world on the arcade screen: walking, camera, drawing, dock, sea, enemies
            └─ js/links.js      a link for every game (address bar, Back button)
classic/index.html             original Tide Climb (self-contained, iframed)
```

## Load order

Scripts load in the order listed in `index.html`, and the order matters:

1. `core.js` creates `window.Arcade`, loads the save, and defines the catalogues (`A.UPG`, `A.HATS`, `A.BODIES`, `A.FACES`, `A.PETS`, `A.TROPHIES`, `A.CPU_GAMES`) and helpers.
2. `quiz.js` and `theme.js` add helpers that games use while they are being registered or created.
3. `js/games/*.js` register games. **Registration order is display order** in the hub, and game groups (12 per group) are cut from it, so new games go at the end of the list.
4. `extras.js` adds systems the shell and hub call (`A.sfx`, `A.music`, `A.afterGame`, `A.openChest`, quests, daily challenge).
5. `shell.js` wires up the play screen and exposes `A.open(id)`.
6. `hub.js`, `home.js`, `explore.js` build the screens the player sees and start their render loops.

## Screens

`index.html` holds every screen as a `<section>`; only one is visible at a time (the rest have `hidden`).

| Section | Owner | What it is |
| --- | --- | --- |
| `#hub` | `hub.js`, `explore.js` | The arcade screen: header (level bar, gold, toggles), the 3D harbour stage `#avc`, today's daily/quests/modes, the game list with search, filters and groups |
| `#shop` | `hub.js` | Coats, hats, faces, pets and upgrades, with a live preview canvas `#svc` |
| `#troph` | `hub.js` | Trophy list with filters |
| `#home` | `home.js` | The player's room and house picker |
| `#play` | `shell.js` | The game canvas `#cv`, overlay card `#ov/#card`, HUD `#stats`, on-screen pads `#pad` / `#pad2` |
| `#classic` | `hub.js` | The iframe for Tide Climb classic |
| `#bgonline` | `hub.js` | The iframe for Blast Grid online (the live standalone Blast Grid site, which has the online lobby) |
| `#modal` | `hub.js`, `theme.js` | Shared modal (theme picker, chest opening) |

## Links to games (`js/links.js`)

Opening a game puts its id in the address, such as `https://gamesr0ck.github.io/harbour-arcade/#/crew`, and opening that address goes straight to the game's start card. The part after `#` never reaches the server, so this works on GitHub Pages and from disk. The framed games use `#/classic` and `#/blastonline`. **A game's id is now public: renaming one breaks links people have already sent.**

The shell and hub call `A.showLink(id)` when a game opens and `A.showLink('')` when it closes. The browser's Back button leaves a game the way the ‹ Arcade button does: in the middle of play it pauses first.

## Save data (`A.S`)

`core.js` builds a default save (`DEF()`), merges whatever is in `localStorage`, then fills in every field newer versions added, so old saves keep working. `A.save()` writes it back; callers save after every change that matters.

Main fields:

| Field | Meaning |
| --- | --- |
| `gold`, `xp` | Currency and experience (`A.level()`, `A.gainXP()`) |
| `upg` | Upgrade levels by id. Zero-filled for every id in `A.UPG`, so a new upgrade never reads as `undefined` |
| `look` | Avatar: `body`, `coat`, `hat`, `face`, `pet` |
| `owned` | Bought cosmetics (`'c:'` and `'f:'` prefixes for coats and faces) |
| `best` | Personal best score per game id |
| `stat`, `trophies` | Counters used by trophy tests, and earned trophy ids |
| `opt`, `mode`, `size` | Start-card choices per game (options, mode variant, board size) |
| `cpuLv`, `skill`, `diffFun` | CPU difficulty: fixed level, adaptive skill (0 to 3), and whether the player chose "Play for fun" |
| `pad`, `mute`, `music`, `intro`, `mathOn`, `mathLv`, `skin`, `grp`, `fav` | Settings and hub state |
| `daily`, `quests`, `chests`, `petxp`, `home`, `secret`, `xplr`, `foesLv` | Daily systems, pet levels, home, harbour exploration |
| `isl`, `town`, `blast`, `reef*`, `myQ` | Long games keep their own progress here |

Rule: any new field must get a default in `core.js` so saves from before it existed load cleanly.

## The game runner (`shell.js`)

The shell runs one game at a time and owns everything around it: the canvas, the loop, input, the start card, pause, the results card and payout.

### Lifecycle

```
A.open(id)  ──> start card (menu)  ──> how-to-play intro (optional)  ──> play  ──> over (results card)
                  │  def.create(env) once for a preview                │            │
                  └─ pickers: modes, sizes, opts, CPU level, 2P, math   │            └─ Arcade / Play again
                                                         def.create(env) again, fresh
```

- `state` is one of `idle`, `menu`, `intro`, `play`, `paused`, `over`.
- The game is created **twice**: once behind the start card for a preview, and once when play starts. A game must not mark one-time state (such as "intro seen") inside `create()`.
- The loop uses `requestAnimationFrame` with a **fixed step of 1/120 s** (`inst.update(1/120)` as many times as needed), then one `inst.draw(ctx, viewH)`. Frame time is capped at 50 ms. The frame body is wrapped in `try/catch` so one bad frame logs a warning instead of freezing the game.
- The play area is always **360 units wide** (`A.W`); height (`viewH`) follows the screen. The shell scales the context so games draw in these logical units.
- After the game draws, the shell draws the theme overlay (`A.themeFX`), a "polish" layer (grain, top light, vignette), and math breaks when they are on.

### Input

The shell turns keyboard, on-screen pad buttons, pointer taps and a second player into a few simple values on `env`:

- `env.keys` / `env.keys2`: held state for `left`, `right`, `up`, `down`, `jump`, `pet`.
- `env.pressed()` / `env.pressed2()`: jump was pressed since the last check (edge, cleared on read).
- `env.hit(key)`: a latch for quick taps of any key, cleared on read. Use it for menu-style input so a tap between frames is never missed.
- `env.used(power)`: a power key (ice, storm, turbo, zap, mega, ink, whirl) was pressed.
- `env.taps`: pointer taps in game units, for games with `grid:true`.
- `env.ptr`: `{down,x,y}`, whether a finger or the mouse is held on the board and where (game units), for games with `drag:true`.
- `env.turns`: true in a take-turns match, for games that skip saved progress there.

Mapping rules worth knowing:

- If a game does not set `topdown:true`, keyboard Up/W is treated as Jump. Games that read `keys.up` must set `topdown:true`.
- M, Enter, Space are Jump for player 1 (Space is player 2's jump in two-player mode). X and C are the `pet` key.
- `def.pad` lists the on-screen buttons; it must cover every key the game reads, so the game is playable with touch only.

### Results and payout (`finish`)

A game ends by calling `env.finish(result)`:

| Field | Meaning |
| --- | --- |
| `score` | The number compared with the personal best |
| `gold` | Base gold earned |
| `place` | 1 to 4 for games against CPUs (drives trophies, tournaments and adaptive difficulty) |
| `big`, `title`, `lines` | Text for the results card |
| `cleared`, `cup` | Flags some trophies look for |
| `noBest` | Don't record a best (story games) |
| `delay` | Milliseconds before the card appears |

The shell then multiplies gold by the CPU-difficulty gold factor, adds the map-upgrade bonus, applies luck (upgrades, level and pet), maybe doubles it (Golden touch), adds math-break gold, grants XP, calls `A.afterGame` (daily, quests, chests, pet XP), checks trophies, adjusts adaptive CPU skill, records the best and advances a tournament if one is running. Card buttons are disabled for 0.9 s (`armCard`) so a held key or tap doesn't skip the results.

## The game contract

A game is a plain object passed to `Arcade.register`. Minimal example (from `js/games/eel.js`):

```js
A.register({
  id:'eel', name:'Eel Eats', tag:'One line for the game list',
  blurb:'Paragraph for the start card', how:['Bullet', 'Bullet'],
  pad:['left','up','down','right'], topdown:true,
  fmt:s=>s+' fish',                // how a score is shown
  thumb(c,w,h){ /* draw the list thumbnail */ },
  create(env){
    // set up state from env.stats, env.look, env.viewH
    return {
      update(dt){ /* fixed step, read env.keys, call env.finish(...) once */ },
      draw(ctx,vh){ /* draw in 360 x vh units */ },
      hud(){ return [['fish','3']]; },   // label/value pairs for the header
      get dbg(){ return { /* state for tests */ }; }
    };
  }
});
```

Optional definition fields the shell understands:

| Field | Effect |
| --- | --- |
| `powers:true` | Shows power buttons and keys; the game builds `A.makePowers(env,{me,rivals,pos})` and applies `P.factor(e)` to movement |
| `twoP:true` | Offers "2 players" on the start card; the game reads `env.two`, `env.keys2`, `env.pressed2()` |
| `modes:[[id,label],...]` | Variants that are separate registered games; the picker swaps between them (the extra ones set `hidden:true`) |
| `sizes`, `sizeKey`, `sizeLabel` | Board size picker, read with `A.boardSize(key)` |
| `opts:[{key,label,items,multi,showIf}]` | Start-card pickers, read with `A.opt(key)` (index) or `A.optOn(key,i)` for multi-pick |
| `cpuIf()` | Hide the CPU difficulty picker when the chosen option has no CPUs |
| `cardBtns:[{label,run,showIf}]` | Extra buttons on the start card (for example the question editor) |
| `grid`, `gridKeys` | Tap input on the board, and Q/W/E, A/S/D, Z/X/C as a 3×3 keypad |
| `drag:true` | Tracks a held finger or mouse on the board in `env.ptr` (Crew Cannon) |
| `tapJump` | Any tap on the canvas is Jump |
| `jumpLabel`, `petLabel` | Labels for the Jump and `pet` pad buttons |
| `themed:true`, `themeBlurb` | The game handles themes itself, so the shell does not apply the theme colour filter |

Optional instance methods: `canMath()` (return false when a math break would be unfair, such as mid-jump) and `typeOn()` (the game wants typed text, see `A.quizType`).

### Every new game needs a stat book

A new game is not finished until it has a stat book in the shop: a book that shows the player the stats of everything in the game. For a game with enemies that means every enemy and boss (HP, damage, speed, what you win) and the player's own weapons, towers, pets or gear. A game without enemies lists the numbers it does have, such as its items, tools and rivals.

The book reads the game's constants. It never has its own copy of a number, also not inside a sentence:

1. Give every number the player would want to know a name at the top of the game file, and let the game's rules use that name. If a number depends on the wave or level, make it a small function that both the game and the book call.
2. Share those names in `A.STATS.<id>`, just above `Arcade.register`.
3. Add an entry to `BOOKS` in `js/books.js` that builds its pages from `A.STATS.<id>`.

```js
// js/games/castle.js
const FOE={crab:{hp:1,hurts:1,...},...},HEARTS=12;
A.STATS.castle={FOE,HEARTS,...};
// ...and the rules use the same names: hp-=FOE[f.k].hurts

// js/books.js
castle:{cost:100,cover:'#d9b77a',make(){const {FOE:F,HEARTS}=A.STATS.castle; /* pages from F and HEARTS */}}
```

To check it, change a number in the game file and open the book: the book must show the new number, and the game must play with it.

### Games with CPU rivals

A CPU game is listed in `A.CPU_GAMES` and calls `A.tune(RIVALS)` at the top of `create()`. `A.tune` scales each rival's numbers by the current difficulty from `A.cpu()`, which returns multipliers `{s, t, e, g}` (speed, think time, error rate, gold). With "Match my level" (the default) the multipliers are blended from the player's skill value for that game, which `A.adjustSkill` moves after each result.

### Powers (`A.makePowers`)

One shared module in `core.js` handles every upgrade that affects opponents or helps the player inside a game: manual powers on keys (ice, storm, turbo, zap, mega, ink, whirl), automatic powers against CPUs (aura, thunder, mud, bees and many more) and automatic helpers (boost, armor, warp and others). A game opts in with `powers:true`, gives the module its player, rivals and a position function, calls `P.update(dt)` and `P.draw(ctx)`, and multiplies movement by `P.factor(entity)`. Adding a new power only touches `core.js` (catalogue in `A.UPG`, numbers in `A.stats()`, logic in `makePowers`) and, for a manual power, the key and button maps in `shell.js`.

## Shared helpers worth reusing

- Drawing: `A.drawAvatar`, `A.drawHat`, `A.drawFace`, `A.drawPet`, `A.drawCrate`, `A.bgFill` (textured background keyed by colour), `A.tex`, `A.gloss`, `A.shade`, `A.mix`.
- Particles: `A.puff(list,x,y,n,colour,speed)`, `A.stepParts`, `A.drawParts`.
- Maths: `A.clamp`, `A.rnd`. Text: `A.esc` for anything put into HTML.
- Quiz: `A.quizMake`, `A.quizMath`, `A.drawQuiz`, `A.quizInput`, `A.quizOpts`, typed answers with `A.quizType` / `A.quizTyped`.
- Sound: `A.sfx(name)`, `A.music(track)`.

## Other systems

- **Hub (`hub.js`)**: builds the game list from `A.games` (skipping `hidden`), adds Tide Climb classic and Blast Grid online last (both open in a frame instead of the game runner), handles search (spans both lists and says where a game is), filters (All, Favourites, 2 players), the Harbour Arena toggle (#arenago: games in `A.CPU_GAMES` live in the Arena, the rest in the main list, each with its own groups of 12 saved in `S.agrp`/`S.grp`), the shop panes, the trophies screen and the gold purse animation.
- **Harbour (`explore.js`)**: a small hand-written 3D renderer (perspective camera behind the climber, flat-shaded boxes drawn in painter's order) for the arcade screen. Walk the dock, board any sailboat, sail to four islands, fight optional enemies, and find three secret chests a day. Gold from exploring is capped per day.
- **Mainland and festivals (`world.js`)**: `A.makeWorld(T)` gets the drawing tools and player state from `explore.js` and returns `step`, `draw`, `ground`, `sky`, `over`, `hud` and `openMap`. The mainland is x ±1600, z -3400 to 0 (the dock starts at z 0). Solid things are appended to `CR` with `skip:1` so walking and jumping treat them like crates. The season comes from `A.arenaEvent()` in `arena.js`; `FEST` holds each festival's colours, host and decorations, `LAND` its centrepiece, `TOUR`/`STAY` the Travelling Fair's rotation. The world is rebuilt when the day changes. Saved in `S.world` (`seen` places, and today's `got`, `fgot`, `hunt`, `treat`). To add a festival, add it to `EVENTS` in `arena.js` and to `FEST`, `LAND`, `MOVER`, `TREAT`, `LINES`, `GRASS`, `LEAF` and `TOUR`.
- **Cannons (`cannons.js`)**: the Shop's Cannons tab sells the Harbour Defenders towers that have a `shop` price in `defend.js`; owned ids are in `S.cannons`. Add one by giving a tower in `BASE` a `shop` price. The game's bar gets pages when there is more to buy.
- **Harbour Defenders on low screens**: a laptop shows about 300-520 px of height, so roads are shorter there. Each lane has a `pace` (its length against the same road at `REFH`) that scales every enemy movement, so a level takes the same time on every screen. Multiply by it when you add a new way to move enemies, and test at a low `viewH` too.
- **Stat books (`books.js`)**: sold in the Shop's Stat books tab and opened from there or from the start card (`A.openStatBook(id, then)`); owned ids are in `S.statBooks`. `BOOKS.<id>.make()` turns the game's `A.STATS.<id>` into pages when the book is opened. The rule for new games is under [Every new game needs a stat book](#every-new-game-needs-a-stat-book).
- **Home (`home.js`)**: a tap-to-place room editor. Furniture, walls and floors come from `A.HOME` in `extras.js`; each house keeps its own room layout.
- **Themes (`theme.js`)**: `A.THEMES` changes the arcade name, page colours (`data-skin` on `:root`), harbour sky and sea, swaps words in game names, and applies a CSS filter to games that are not `themed`.
- **Trophies and levels (`core.js`)**: `A.TROPHIES` entries are tests over a finish event and `S.stat`; `A.checkTrophies` runs after every game and `A.checkMeta` for hub-only trophies. Level-locked items carry `lv:N`.

## Testing

There is no test runner in the repo. Games are checked headlessly with Playwright by loading `index.html` from `file://` and driving `window.__arc` (`start`, `begin`, `run`, `tick(dt)`, `press()`, `keys`, `inst`, `state`). Most games expose a `dbg` getter with their internal state so a bot can play them. Because `__arc.keys` bypasses the keyboard mapping, test key mapping with real key presses. The harbour has its own hooks on `A.__explore`.

## Safety (`js/safe.js`, `js/lock.js`)

Everything runs in the player's browser from a public repository, so this makes cheating harder, not impossible. A determined person with developer tools can still get around it, and only a server could stop that.

- **Sealed saves.** `ArcadeSafe.Save` scrambles the save and signs it. `harbour-arcade-v2` is the save, `-b` the last good copy (refreshed on load and every 5 minutes), `-m` the fingerprint of the old plain save when it was read. A changed save is refused and the last good copy comes back. The old `harbour-arcade-v1` save is read once and never written or deleted. Someone who deletes every `v2` key can still get one plain `v1` save accepted.
- **No shared names.** `lock.js` loads last and removes `Arcade`, `ArcadeSafe` and `__arc` from the page, so every file must keep its own `const A=Arcade` at load time. From `file://` they stay, for tests, and only there is `__netTransport` honoured.
- **Online data.** `net.js` runs every message through `SAFE.clean` (no markup, no `__proto__` keys, size limits), rebuilds result tables with `SAFE.table`, checks looks and options against the catalogues, limits messages per second, and lets one friend into a room. PeerJS must match a fixed fingerprint (`PEER_SUM`): update it together with the version.
- **Codes.** Friend codes go through `SAFE.look`; Game Maker codes are checked in `decode`.

## Hosting

Any static host works. The arcade is also published as a Claude artifact from the same files with the same paths (`index.html`, `css/…`, `js/…`, `classic/index.html`).

## Arena and arcade extras (`js/arena.js`)

Loaded last. It wraps `A.afterGame` (stickers `S.stk`, per-game plays/wins `S.ach`, Arena points/streak/pass `S.ar`, event tokens `S.ev`, happy-pet bonus), `A.cpu` (rival of the day plays tougher), `A.drawHat` (`ar_*` and `ev_*` hats) ; it also provides `A.worldWeather` (weather and day/night), which `explore.js` draws under the words. It adds the `#xs` screen (`A.openXS(page,tab)`: arena, me, pets, event), the Arena strip under `#arenago`, the Profile and Pets header buttons, the event and dock mini-game buttons in Special modes, and the Weekly Arena Cup (`A.startWeeklyCup`, `A.seq.kind==='wcup'`, 8 games; the shell scales cup thresholds by game count and calls `A.arenaCupDone`). The shell passes `two` and `cpu:false` in 2-player games to `A.afterGame`.


## Take turns (shell)

Every game without `twoP` (and not in a tournament) shows "Just me / 2 players: take turns" on its start card (`S.turns[id]`). In turns mode the shell runs the game twice: Player 1, then Player 2 (`env.look` is `A.P2LOOK`, `env.stats` is FAIR). `finish` hands off to `turnFinish`, which compares place (CPU games) then score. No tickets, bids, records or game gold; both players share +10 gold and 15 XP.

## Trading (`js/trade.js`)

Two friends swap things over the same direct link as online games (lobby id `'trade'`, `A.openLobby('trade')`; `net.js` passes `{trade:…}` messages to `A.tradeMsg`). Ways in: Shop > Trade, and Profile > Friends.

- Things are named by where they are kept: `o:` + key in `S.owned`, `h:` + furniture, `s:` + sticker. `info()` decides what can be traded: bought things and chest furniture. Free, level-locked and `earn` items can't. Up to 6 things and 1,000 gold a side.
- Each player must confirm 10 times (`NEED`), at least 0.7 s apart. Any change sets both counts to 0. A confirm carries the exact deal, including each side's `rev`, so one still on its way never counts for a later deal.
- When both counts reach 10 each side checks again and swaps its own save once, then writes the backup save too, so an old backup can't undo the trade.
- There is no server: a friend's claim to own something can't be proven, and a link that drops during the very last confirm can leave one side unfinished.

## Online play (`js/net.js`)

Peer to peer with PeerJS (loaded on demand from jsDelivr, public PeerJS cloud broker; no server of our own). A game opts in with `online:true` (and `netOpts` for the start-card options the host shares). The start card shows "Play online with a friend", which opens the lobby (`A.openLobby(id)`): Host shows a 5-letter code (peer id `harbourarcade-<game>-<CODE>`), Join types it. `A.net` = `{game, role:'host'|'guest', friendLook, friendName, in, atk, snap, fin, gone, send}`. The host runs the real game, reads the guest's buttons from `A.net.in`/`A.net.atk` and sends snapshots (`{s}`) about 30 times a second plus the guest's result (`{fin}`); the guest only sends buttons (`{in}`) and draws snapshots. Pressing Play on the host sends `{start}` and the guest starts via `A.runNow()`. Online matches use no tickets or bids. Tests can replace the transport with `window.__netTransport` (see /tmp/t/tnet.js style: two pages bridged with exposeFunction). Only Ship Clash uses it so far.

Online connections (net.js) add a TURN relay (Open Relay, staticauth.openrelay.metered.ca, logins made with HMAC from its shared secret) after STUN, load PeerJS from jsdelivr then unpkg, use a reliable data channel, retry a join once after 15 s and explain network blocks.

Turn-based games can skip snapshots: any `{g:...}` message lands in `A.net.q` for the game to read. Pirate Battleship does this: each player keeps their own fleet secret, sends `{shot:[x,y]}` and the defender answers `{res:[x,y,hit,sunkCells,lost]}`. The host fires first; the queue is cleared when a round starts.

Score-sharing games (Quiz Boat Race, Shell Quiz Tycoon, Lava Rise) use `A.netPeer(game,dt,me,friend,fields)`: each player plays on their own screen, sends their fields 10 times a second and sends power-ups (`fx`) and the win (`won`). Laser Tag, Sinking Docks, Quiz Tag and Knock Dock are host-run with snapshots like Ship Clash; the friend replaces a CPU (in Quiz Tag and Knock Dock the friend is player 2 and sends picked power-ups as `{g:{fx}}`).

Mirror games (`online:'mirror'` with `twoP:true`: Crab Pong, Beach Tennis, Sky Steps, Pelican Gobble, Eel Trails, Pet Brawl, Crab Sumo, Pier Ping Pong, Lobster Hockey, Fish Keepaway, Hot Puffer, Quick Draw Fishing, Beach Karts, Beach Football (P2 is your teammate), Boss Rush (co-op, shared hearts), Pier Bowling (take turns), Rope Swing (always a race)) need no network code of their own beyond `netGet()/netSet(s)/netTick(dt)`. The shell (`mirrorWrap` in shell.js) runs the local 2-player game on the host, fills `keys2`/`pressed2` from the friend's input, sends `netGet()` 30 times a second, and sends the finish card. The guest only sends input and draws snapshots. `A.P2LOOK` is the friend's look on the host; result names "Player 1/2" become "You" or the friend's name. `A.netPack(v,fy,skip)` / `A.netUnpack(t,s,uy)` copy whole objects, with keys y/hy/ty scaled by fy/uy so different screen heights line up. Games draw "You" with `guest()` checks (`A.net.role==='guest'`).
