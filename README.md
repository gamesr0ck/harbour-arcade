# Harbour Arcade

A small browser arcade built around Tide Climb. Pick a game, earn gold by playing well, then spend it on hats and upgrades for your climber. Progress is saved in the browser (sealed, in localStorage key `harbour-arcade-v2`).

## Play

Open `index.html` in any modern browser. No build step or dependencies. Keyboard on desktop; on-screen buttons on phones.

Every game has its own link: open a game and copy the address bar, for example `https://gamesr0ck.github.io/harbour-arcade/#/crew`.

## Publish on GitHub Pages

The site is plain static files with relative paths, so it runs from any folder, including `https://gamesr0ck.github.io/harbour-arcade/`.

1. On GitHub, open the repository's **Settings > Pages**.
2. Under **Build and deployment > Source**, pick **GitHub Actions**.
3. Push to `main` (or run the **Deploy to GitHub Pages** workflow from the Actions tab). The workflow in `.github/workflows/pages.yml` copies `index.html`, `classic/`, `css/`, `js/` and the images into the site and deploys it. Docs and other repo files are not published.

Pages on a private repository needs a paid GitHub plan (Pro, Team or Enterprise). On a free plan, make the repository public first.

Saves are kept per browser and per site, so progress from the artifact or a local copy does not carry over to the Pages site.

For how the code is organised and why, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/DESIGN.md](docs/DESIGN.md).

## Games

| Game | What you do | Gold |
| --- | --- | --- |
| Clock Climb | 60-second race up a tower against three CPU climbers (Pip, Marlo, Juno). Pick the tower on the start card: Containers, Lighthouse (moving ledges) or Ice tower (slippery). Checkpoint flags every 25 m catch you if you fall; grab coins and +5 s clocks. Highest climber at time-up wins. | Half your height in metres, plus 1 per coin, plus 40 / 25 / 15 / 5 for 1st to 4th |
| Rooftop Dash | Auto-runner across warehouse roofs. Solo run, or race Pip, Marlo and Juno to the 300 m flag (picked on the start card). Free double jump, Down to slide under washing lines, signs and crane hooks, grab a chimney or wall and jump to wall-jump, stomp pigeons for coins. Grappling hook and Jetpack upgrades save you. | Solo: 1 per coin, plus 1 per 20 m. Race: 1 per coin plus 40 / 25 / 14 / 6 |
| Starfall Pier | Catch falling stars in your net for 70 s. Levels with a goal (opt `catchLevel`: night pier, meteor shower, lightning storm, space with low gravity) or a race vs CPUs on the same pier (opt `catchMode`). Gold, rainbow (x2 for 10 s) and shooting stars; anchors/meteors cost a heart, bombs stun, jellyfish sting, gulls steal (jump into them to bonk). Combo multiplier up to x5. Boxes: giant net, star magnet, double net. | half your stars, +30 for a goal, +40/25/15/8 for race places |
| Raft Rumble | Top-down bumper brawl vs three CPUs. Tap Dash to dash, hold for a charged shove; Hop (X, `petLabel`) to jump, again in the air to ground pound. Modes (opt `raftMode`): last one dry, best of 5 rounds, 2 vs 2 teams with Marlo, king of the raft. Shapes (opt `raftShape`): round, square, long log, two rafts that drift together, spinning. Hazards (opt `raftHaz`): shark bumps, big waves, gulls dropping fish, banana peels. Pickups: heavy boots, spring glove, bubble shield. | 12 per knockout plus 40/22/12/4 for places |
| Shell Scramble | Top-down shell race vs three CPUs. Your bag holds 10; bank shells in your bucket (only banked shells count). Dash into rivals to knock shells out. Pearl 3, golden conch 10, magic shell freezes rivals. Crabs, thieving gulls, waves and holes. Modes (opt `scrMode`): classic 60 s, team scramble, steal the bucket, race to 30. Beaches (opt `scrBeach`): sunny bay, rocky cove (rocks), night beach (lantern light), jungle beach (palms). | 2 per banked shell plus 30/18/10/3 for places |
| Dockside Fishing | Steer a hook, catch up to 3 fish and bring them to the surface to bank them. Jellyfish cost a heart and your catch. | Half your points |
| Lighthouse Keeper | Flash the sweeping beam when it lights a boat to guide it off the rocks. Earlier is worth more. | 1 per point |
| Harbour Regatta | Top-down boat race up the channel against three CPU boats. Dodge buoys and rocks, hit boost pads. | 45 / 28 / 16 / 6 for 1st to 4th |
| Pier Tug-of-War | Tap as fast as you can in three rounds against Pip, Marlo and Juno. | 15 per round won, plus 20 for all three |
| Dock Sprint | Auto-run 100 m race vs 3 CPUs, like Harbour Regatta: Up/Down switch lanes to dodge crates, Space/M for a short hop, yellow arrows give a speed burst. | 45 / 28 / 16 / 6 for 1st to 4th |
| Crane Drop | Drop swinging containers onto a stack; overhangs are cut off. Special containers: gold (+3 gold), ice (next one slides), heavy (slow swing). 5 perfect drops in a row widen the stack. Scene changes at 10/20/30 floors (sunset, night, storm). Race mode: 60 s vs Marlo's CPU crane (split screen). | Solo: 1 per floor, 2 per perfect, 3 per gold container. Race: floors + gold + 30 for a win |
| Signal Flags | Watch the flag sequence, then repeat it with the arrows. | 3 per round |
| Snowball Showdown | Snowball fight against three CPUs on a frozen dock; throws auto-aim at the nearest rival. | 2 per hit, plus 35 / 20 / 10 / 3 for 1st to 4th |
| Crab Bonk | Whack-the-crab on a 3×3 grid of sand holes (tap, or Q W E / A S D / Z X C). Don't bonk the turtles. | Half your points |
| Ring Toss | Lock the aim, set the power, land rings on bobbing buoys. 10 rings. | 1 per point |
| Buoy Bounce | Auto-bouncing climb up floating buoys; springs, moving buoys and rotten planks; screen wraps. | 1 per 5 m, plus coins |
| Bubble Pop | Tap rising bubbles; touching same-colour bubbles pop together (chain² points). Avoid urchins. | 1 per 6 points |
| Splash Dive | Diving contest vs three CPUs: flip in the air, finish before the water. 3 dives each. | 40 / 25 / 15 / 5 for 1st to 4th, plus half your total |
| Cube Paint | Paint cubes your colour against three CPUs. Two modes, picked on the start card: **Floor grid** (walk over a top-down floor) or **Jump board** (side-on rows of floating cubes; land on a cube to paint it, jump up through cubes, Down to drop). Floor grid has board shapes (Square, Ring, Plus, Diamond, Holes; fall in a hole and you respawn) and pick-ups: paint bombs colour a patch, the big brush paints wide for 8 s, the roller paints a whole row. Painting new cubes without stopping builds a combo; every 8 gives a free splat. Most cubes after 60 s wins. | Floor: 1 per 3 cubes; board: 1 per 2 cubes; plus 35 / 20 / 10 / 3 for 1st to 4th |
| Hot Puffer | Hot-potato tag with a pufferfish about to pop, against three CPUs. Last one standing wins. | 45 / 25 / 12 / 4 for 1st to 4th |
| Kraken Showdown | Boss fight: throw harpoons at the Kraken's eye (30 HP), dodge warned tentacle slams and falling ink. Power-ups work on the Kraken. | Win: 80 + 10 per heart left + time bonus; lose: 2 per hit |
| Musical Crates | Musical chairs vs three CPUs: when the music stops, grab one of the crates; whoever misses out is out. | 45 / 25 / 12 / 4 for 1st to 4th |
| Eel Eats | Steer a growing eel on a grid, eat fish (golden ones are worth 3), don't hit walls or your tail. | 1.5 per fish |
| Dock Drums | Rhythm game: hit notes in three lanes (Left, Jump, Right, or tap) during a 45 s song. Combos of 10+ double points, 25+ triple. | 1 per 600 points |
| Gull Glide | Flap through gaps between ship masts; coins on the way. Extra hearts survive a bump. | 2 per mast, plus 1 per coin |
| King of the Pier | Stand alone in a glowing ring (it moves every 8 s) to score, shove CPUs out with dashes. Power-ups work. | 1 per 8 points, plus 40 / 22 / 12 / 4 for 1st to 4th |
| Treasure Dig | Dig a 6×8 beach; numbers show chests touching that square; crabs cost a heart. Clear a beach for +10 s. Shell magnet makes chests sparkle. | 4 per chest, plus 10 per beach cleared |
| Lobster Hockey | Table hockey on ice. Modes: 1 vs 1 (rival gets tougher as you win), 2 vs 2 with Kai (or player 2), goalie shootout (5 shots each, then sudden death), tournament vs Pip, Zip, Nix and Bram for the Lobster Cup. Options: 1 or 3 pucks, classic or crazy rink (bumper, cracks, snow piles). Hold Dash for a slap shot. | 12 per goal, plus 40 for a win; cup 150 |
| Pier Bowling | Lock your spot, lock your angle, roll, and hold left/right to spin. 5 or 10 frames, vs CPUs (Pip, Marlo, Juno take turns on a scoreboard), or 6 pin challenges. Lanes: smooth, bumpy, oily, crab. Balls from the shop: bowling ball, pineapple (splits), puffer ball (big). | half your score, plus place bonus vs CPUs; 12 per challenge |
| Seal Show | Head beach balls to keep them in the air; a new ball joins every 12 s (up to 5). 3 splashes allowed. | 1 per 2.5 bounces |
| Cannon Clash | Four ships vs three CPUs: sail left/right to dodge, Up switches target, Space fires. 4 hits sinks a ship (you get 5). Power-ups work. | 50 / 28 / 14 / 5 for 1st to 4th, plus 3 per hit landed |
| Pearl Diver | Sink ever deeper; grab pearls (gold = 5) and air bubbles, dodge stinging jellyfish before your air runs out. | 1 per pearl, plus 1 per 10 m |
| Crab Soccer | One-on-one beach football vs a CPU for 90 s; dribble by running into the ball, Space kicks. Each win brings a tougher rival. Power-ups work. | 10 per goal, plus 40 for a win (15 for a draw) |
| Kite Flyer | Hold to lift your kite, let go to dip. Catch stars, dodge gulls and storm clouds. 3 tangles. | 0.8 per point, plus 1 per 40 m |
| Wave Rider | Three-lane surfing: Up/Down switch lanes, Space hops rocks, ramps launch you to high coins. Gets faster. | 1 per 50 m, plus half your coins |
| Treasure Hunt | One chest at a time pops up on the beach (an X marks the next spot); race three CPUs to grab it. Gold chests are worth 3. Power-ups work. | 3 per point, plus 35 / 20 / 10 / 3 for 1st to 4th |
| Shell Shuffle | Follow the pearl while the shells shuffle, then pick. Faster each round; 4 then 5 shells. 3 wrong picks. | 4 per round |
| Firework Show | Burst rockets from three launchers inside their glowing rings (Left / Space / Right, or tap). 45 s. | 1 per 120 points |
| Coin Rain | Side-on pier vs three CPUs: run and jump to catch falling coins (gold bars = 5), avoid falling crabs. 45 s. Power-ups work. | 0.6 per coin, plus 35 / 20 / 10 / 3 for 1st to 4th |
| Whale Watch | Tap (or aim and Space) to photograph surfacing dolphins (1), whales (3), orcas (5) and narwhals (10); rubbish costs 3. 45 s. | 0.45 per point |
| Rope Swing | Swing from rope to rope to a finish flag in 4 worlds (harbour, jungle vines, pirate rigging, volcano), race CPUs Pip/Marlo/Juno to the flag, or play endless. Trampolines, spinning rings, snapping ropes, coins and golden parrots, Perfect catch bonus, flips in the air (press Jump while flying). Opts `swingMode`, `swingWorld`. | about 0.3 per point, plus 40/25/15/8 for race places |
| Beach Volley | 1v1 volleyball against a CPU; first to 7. Power-ups work. | 6 per point, +40 for a win |
| Crab Maze | Collect every pearl, then reach the exit; each maze adds 10 s. | 8 per maze plus 1 per pearl |
| Pier Pinball | Flippers on left/right; bumpers, slingshots and 4 buoy targets that raise the multiplier. 3 balls plus Extra hearts; Shell magnet saves the first drain. | 1 per 250 points |
| Pelican Gobble | Four pelicans round a tide pool; slide along your side and snap fish. Golden fish 3, pufferfish sting. Vs 3 CPUs, power-ups work. | 1.2 per fish plus place bonus |
| Gull Patrol | Squirt a swaying gull flock with a water cannon before it reaches the chip stall; dodge splats. Waves speed up. | 1 per 40 points |
| Harbour Hop | Hop across quay lanes of fish carts, then over the water on floating crates and logs. Busier every 3 crossings. | 7 per crossing plus points/20 |
| Eel Trails | Four eels leave trails; touch one or the wall and you're out. 3 rounds vs 3 CPUs, points for surviving. Power-ups work. | 6 per point plus place bonus |
| Barnacle Breaker | Bounce a pearl off your surfboard to knock barnacles off the hull. Wide board, triple pearl and extra-life drops. | 1 per 30 points |
| Shell Swap | Swap neighbouring shells to make lines of 3+; combos multiply, lines of 4+ add 2 s. 60 s. Tap or keyboard cursor. | 1 per 40 points |
| Crab Pong | 1v1 table tennis vs a CPU crab, first to 5; each win brings a tougher rival. Power-ups work. | 6 per point, +40 for a win |
| Iceberg Blaster | Spin, thrust and blast drifting icebergs that split into smaller chunks; screen wraps. Waves. | 1 per 120 points |
| Mini Golf Pier | Six holes of crazy golf: aim, hold to charge, release to putt. Sand slows, water costs a shot. | 2 per point (5 per hole at par) |
| Fish Keepaway | Grab the big fish and keep it from 3 CPUs; holding it scores every second. Bump or dash into the holder to steal it. Power-ups work. | 2 per point plus place bonus |
| Crate Pusher | Six push-the-crates puzzles (verified solvable); you can push but not pull, with undo. 4 minutes for all six. | 15 per puzzle plus a moves bonus |
| Cannonball Dodge | Dodge cannonballs (with edge warnings) and mortars (with landing circles); grab coins. Gets heavier over time. | 0.8 per second plus 2 per coin |
| Lantern Pairs | Memory matching across three boards in 100 seconds. | 2 per pair, plus a time bonus |
| Crab Sumo | 1v1 sumo vs a CPU in a rope ring: push and dash to shove them out. First to 3 rounds; each rival is heavier. Power-ups work. | 12 per round won, plus 40 for a win |
| Quick Draw Fishing | Four anglers, 10 rounds: strike the moment the "!" appears. Too early and you sit out the round. | 5 per fish plus place bonus |
| Tightrope Walk | Keep your balance on a rope between masts while gusts push you. 3 hearts. | 1 per 4 m |
| Sled Slalom | 60 s downhill: pass gates for +1 s, missed gates cost 3 s, rocks and snowmen stun you. | 2 per gate plus 1 per 200 m |
| Boss Rush | Five bosses in a row (Kraken, Crab King, Storm Gull, Ghost Ship, Leviathan); hearts carry over, +1 heart after each win. Harpoons also pop the Ghost Ship's wisps. Power-ups work. | 35 per boss, plus 100 + 12 per heart for clearing all 5 |
| Pet Brawl | Shells (auto-aim) plus your pet: it bites on its own and the Pet button (or X) uses its move. A Super bar fills as you fight; when full the Pet button does a SUPER move (flying pets drop a shell storm). Modes (opt `brawlMode`): free-for-all, team 2 vs 2 with Kai, king of the hill (first to 15 s on the hill), boss brawl vs a giant pet that slams, sprays shells and calls minis. Arenas (opt `brawlArena`): beach, shrinking sandbar, dock with gaps, lava island. Items: health crab, speed sandals, mega shells, beach ball. Bonus pet XP; pet outfits unlocked by pet level (opt `brawlFit`). | 45 / 25 / 12 / 4 for 1st to 4th, plus 8 per knockout, 1.5 per hit, 60 for a boss |
| Pier Ping Pong | Side-view table tennis on the pier, first to 7. Move left and right, tap Swing when the ball is near (it has to bounce on your side first). Serve with Swing. Vs a CPU (Pip, Marlo, Juno, getting harder as you win) or a friend in 2-player. Power-ups work. | 6 per point, plus 40 for a win |
| Beach Karts | Top-down kart race, 3 laps of an oval beach track vs 3 CPUs. The kart drives itself, you steer; sand slows you, yellow arrows boost. Power-ups work. | 45 / 28 / 16 / 6 |
| Cargo Drop | Falling-block puzzle in a ship's hold: slide, turn (Space/M), Down drops faster, Up drops straight down. Full rows clear; 4 at once is a "full ship". Speeds up every 8 rows. | 2 per row plus 1 per 300 points (max 150) |
| Shell Merge | Slide-and-join puzzle on a 4x4 tide pool: matching creatures join into the next one up (sand, pebble, shell ... kraken). Ends when nothing can move. | 1 per 60 points (max 150) |
| Beach Tennis | Top-down tennis, real scoring, first to 3 games. 1 vs 1 or 2 vs 2 (`sizes`), or a tournament cup vs Shelly (lobber), Rocco (smasher), Coral (spinner) and Captain Tusk (first to 2 games each, opt `tennisMode`). Hold Left/Right to aim, toward the net to lob, away for a curving spin shot; high balls near the net become smashes; swing at a ball just out of reach to dive. Courts (opt `tennisCourt`): beach, soft sand (slow), wooden pier (fast), windy. Power-up balls (opt `tennisBalls`): fire, giant, split (a fake ball). Crowd and scoreboard. 2-player works. | 3 per point won plus 50 for a win, 160 for the cup |
| Beach Football | American football, 3 vs 3 (you, Kai and Bo vs Pip, Marlo and Juno), 3 drives each. On offence you carry the ball (Spin dodges a tackle, teammates block); on defence you tackle their runner (Dive reaches further). 4 tries to reach the end zone; touchdown 7. Power-ups work. | 15 per touchdown plus 45 for a win |
| Island Quest | A saved RPG story over four islands (Continue or New adventure on the start card). Captain Blackfin stole the Tide Pearl and gave a shard to each boss: Crab King (Shellport Shore, about level 5), Coco Chief (Palm Jungle, 9), Giant Squid (dark Coral Caves, 13), then Blackfin himself on Ember Peak (17). Islands are built from a fixed seed (js/games/island.js `gen`). Tall grass starts turn-based battles with 22 kinds of creature (poison, burn, ink, dizzy, spikes). Moves: Bonk, Splash, Wave Crash (after shard 1), Tidal Heal (after shard 2), Potion, Run. Talk to Elder Nori, Ranger Kiki, Diver Pell and Rook; Mo sells potions and sea tea; Old Salt at each dock sails between islands or takes you home to bank your gold. OK while walking shows the island map. Fainting sends you back to camp with half your gold. | gold you bank at the dock (max 400), plus 150 for beating Blackfin |
| Bubble Blaster | Top-down shooter on a big scrolling beach (1200 x 1800, mini-map; `blaster.js`). Enemies are turrets that stay put and blast at you when you're in range: crab turrets, robo cannons (3 shots), jelly spinners, gull snipers (aim line), and a Kraken fort every 3rd level. Hold Fire to blast (auto-aims), Super (pad `pet`, X) for a bubble bomb. Bubble domes are safe zones: shots can't get in, you heal, no blasting inside, and Super opens the shop there (Power/Speed/Big shots per blaster, 7 blasters, saved in `S.blast`). Rocks block shots. Clear every turret to finish a level. | coins picked up, 20 x level per cleared level, plus a bonus at the end |
| Sandcastle Siege | Defend a sandcastle from waves of crabs, hermit crabs (2 stomps) and diving gulls (`castle.js`). Stomp crabs, jump into gulls, spend 4 shells on a sand wall (Wall button). Beaches: Sunny 5 waves, Stormy 7, Moonlit 10. Trophies castle, castlenight. |
| Mine Cart Dash | Endless cave runner on 3 tracks (`cart.js`): Up/Down switch tracks, Jump over rocks and gaps, gems and gold nuggets, helmets save one crash, 3 hearts, speeds up. Trophy cart (1,000 m). |
| Pirate Battleship | 7x7 battleship vs Captain Tusk (`battleship.js`, CPU duel, adapts). Ships 4/3/3/2, a hit fires again, Shuffle moves your ships before the first shot, tap squares or use the pad. CPU hunts around hits and uses a checkerboard search; `err` sets how often it guesses at random. Trophy battleship. |
| Seaside Town | Side-view walk-around adventure (`town.js`): town street, beach, woods and cave joined at the screen edges, doors (Up) into the bakery, shop, your house, old mill and lighthouse. Story quest: Mayor Mo, then flour from the mill for Baker Bea, bread for Fisher Fin, his old key opens the cave gate, the glow crystal lights Keeper Lu's lighthouse. Chapter 2: buy a rope from Granny Kelp (10 coins) for Captain Gale at the harbour docks (left of the beach, water gaps and gulls), then climb the rocky hills (rolling rocks) to the snowy peak (right of the woods) to get the compass back from Pepper the parrot, and tell Mayor Mo. Chapter 3: wet fireworks, sail Captain Gale's ship (docks door) to Jungle Isle (beach, deep jungle, old temple), find Chief Koa and 3 golden idols (beach ledges, jungle hill, inside the temple), then cross the temple (moving platforms, rolling boulders, bats) to the Fire Flower and bring it to Mayor Mo. Chapter 4: climb the Sky tower on the snowy peak (moving cloud platforms, gulls, falls return you to the last safe spot) for the Wind Bell, ring it with Keeper Lu for the finale. Progress saves in S.town (opt townSave Continue/New game); moving platforms use mx/ms and carry the player. Jumps needed: crate wall, beach rock, pier, stream, hill, cave holes and rock. Coins, crabs (stomp), bats. Trophy town. A little different every play: random weather (sunny, sunset, night, snow, rain or fog), critters start in new spots and speeds, 4 bonus coins and one hidden treasure chest (+5 coins) in random outdoor places. |
| Shell Quiz Tycoon | Answer-to-earn quiz vs 3 CPUs (`quiztycoon.js`, shared `js/quiz.js` question maker: Easy/Medium/Hard math, spelling, science, animals, mixed facts, or "My questions" written on the start card and saved in S.myQ; a Math setting (opt quizMath, `A.quizOpts()`) switches to "No math": find the matching picture instead; 4 answers on the arrow buttons or taps). Shells per answer, streak bonus, multiplier and insurance upgrades plus Freeze/Mega power-ups in an in-game shop (Shop = pad pet). Goal 5k/25k/100k. Trophy quiztycoon. |
| Quiz Boat Race | Right answers row your boat to Treasure Island (1,500 m) vs 3 CPUs (`quizboat.js`); streaks row further, wrong answers drop your oars 1.2 s, every 4 right answers pick a boost (oars, sail, wave, turbo, anchor, lucky streak). Trophy quizboat. |
| Reef Base Escape | Original escape game (`reefescape.js`): a 3-wide grid of rooms in a sunken base with friends Kai and Bo. Answer questions at safe terminals for team energy (friends answer too; 5 in a row = 30 s Energy rush). Spend it on blasts, 3 extra blasters (spray, long zapper, lobbing mortar), gadgets (slow zapper, shield bubble, speed boost) and upgrade pads. Doors open with energy, switches, a blue key or a code from a poster in a side room; gold keys open treasure rooms (Rainbow ray blaster, Diving helmet hat). Crabs, spore weeds, shell turtles, jelly zappers, Big Pincher mini-boss, 3-phase Mega Weed boss. Knock-outs drop energy. Modes: Story, Hard, Endless floors. Mini-map (tap for full map). Trophies reefescape, reefhard, reefdeep. Round 3: 10 story rooms with 8 story notes, classes (Blaster/Medic/Scout/Engineer), pick 2 of 4 friends (Kai fast, Bo heal, Nia shield, Rex finder), revive knocked-out friends, monster nests, Jelly Queen mini-boss, dark rooms (flashlight or light switch), upgrade levels in the shop, pet bites, time-trial medals, Daily base, save and continue (`S.reefSave`), door/alarm sounds and boss music. Round 4: power-cell doors, laser traps, pressure plates a friend holds, elevator waves, weeds that grow back, teleport pads, healing stations, searchlight rooms, turret kits, blaster parts, the Overgrowth Heart boss with vine pods, a team scoreboard, a type-only answers option, unlockable hats (Diving mask, Sub captain cap, Coral crown) and a "My base" mode with a base builder (`S.reefBuild`). |
| Blast Grid | Grid-maze bomb battle vs three CPUs (`blastgrid.js`, ported from the standalone [Blast Grid](https://github.com/gamesr0ck/blast-grid)). Drop bombs (Jump button, labelled Bomb) to break crates and catch rivals in the blast; flames shoot along rows and columns and set off other bombs. Crates hide power-ups: +1 bomb, +1 fire range, speed. Last one standing wins; if time runs out, survivors rank by points (1 per crate, 2 per power-up, 10 per knock-out). Options: round length (`bgTime`: 1 min, 30 s, 2 min, 3 min, no limit), bomb drops (`bgDrops`: off, random every 5 to 10 s, or a rain in the last 20 s / last third), arena (`bgArena`: grass, desert, ice, night). 2 players on one screen. | a third of your points, plus 40/22/10/3 for places |
| Skyrider Quest | Original side-scrolling flight (`skyrider.js`): your avatar rides Ember the little dragon across the kingdom of Brightvale (meadows, woods, snowy peaks, sunset sea, castle) to recover the Queen's crown jewels, one per land. Up/down to fly, left/right to speed up or hang back, Jump (Fire) breathes fireballs that clear thorny brambles blocking gates and storm crows. Three hearts (plus heart upgrades). Points: 1 per gem, 2 per bramble, 3 per crow, 10 per jewel, 5 per heart left at the castle. Options: journey (`srJourney`: 5 or 3 lands), flying speed (`srPace`: gentle, brave). Option srView: 3D view (camera behind Ember; same 2D game logic projected with depth = x, obstacles spawn AHEAD=380 further so they can be seen coming). Option srStory: Dragon Kingdom of Wrenly (Gregory asked): ride Ruskin (scarlet) with Prince Lucas, wingmates Cinder and Groth auto-fire, talk lines per land (Lucas, Cinder, Groth, Carron, Villinelle), Valos (30 hp, spreads + meteor showers) then final boss Shadowrot (44 hp: shadow fans, homing orbs you can shoot, walls with a gap); one heart back between them. Story picker has all 13 Wrenly books (BOOKS array: lands from WL pool, 5 stones, talk lines, bosses with kind fire/shadow/ice; finished books saved in S.wrenly). Opt srDragon (Wrenly only): Ruskin (boss dmg 2, slower reload), Roke (+2 hearts, slow), Groth (fastest, -1 heart), Cinder (rapid 5 shots, short range); the other two of Ruskin/Cinder/Groth fly as wingmates. Opt srMove (default): you only fly forward while holding right (left flies back), wingmates fire only when you fire. | half your points, +15 for reaching the castle, +10 for every jewel |
| Seaglass Saga | Original real-time action adventure (`saga.js`): you, Mira (healer) and Tok (archer) explore Shellbrook Village, the Whispering Woods, the Tidepool Caves and the Sunken Ruins. There's a power gauge, charge specials, 3 weapons that level up, and a magic wheel (Magic button) for spells, weapons and items. You fight 3 guardian bosses, and there's a shop, an inn, shrines and Home (bank gold). Saved in `S.saga`. |
| Ship Clash | Deck battle vs CPUs (`shipclash.js`): sword, spear, bow and arrows, or an original glowing energy blade; hold Shield to block from the front; fire deck cannons; enemy-ship cannonballs (red warning circles); weapon crates and hearts. Free-for-all or 2 vs 2 with Kai. In `CPU_GAMES`, trophy `shipclash`. |
| Game Maker | Build-your-own top-down game (`maker.js`), creative-mode style: tabs Terrain (8 floors incl. water/lava, fill bucket), Props, Devices, Wiring, Enemies; blaster, shield, energy, coin gate, vending, typed signs, chasing guards; undo, map size 24/36/48, templates, share codes (HAGM1-...), goals incl. Defeat all enemies. 3 slots in `S.maker` (v3, terrain layer `t`, `signs`). |
| Bolt Runner 1-5 | Original robot action platformers (`bolt.js`, ids bolt1..bolt5, one engine): run, jump, wall-slide/wall-jump, dash (always on; hold Down or double-tap a direction), charge shot; intro stage, 8 bosses per game on a 3x3 select (fortress in the middle), 10 boss weapons, bats, shield bots, crushers, ride armor (R), second sub tank with a WARNING intro, boss weapons + weaknesses, hidden armor capsules (legs/helmet/body/arm), heart tanks, sub tank, Wreck Fortress final (game 5 = boss rush). 2 air dash, 3 double jump, 4 Nova sword hero (opt boltHero), 5 guard armor. Save `S.bolt[id]`. |
| Harbour Party | Original party board game (`party.js`, CPU game, twoP + mirror online): 24-space island ring (blue +3, red -3, green lucky), dice, stars cost 20 coins at a moving star space, 5 minigames after each round (Row Race, Coin Shower, Cannonball Dodge, Stop the Clock, Bumper Raft; fixed 470-px arena), bonus Minigame/Coin stars, opt partyTurns 5/10/15. |
| Crew Cannon | Crowd battler (`crew.js`, solo): hold Fire or drag on the board to send sailors through moving ×2 to ×5 gates and smash 1 to 3 crab forts per level; Crab King boss every 5 levels; endless levels built from 10 layouts and 4 worlds. Champion meter (pad `pet`, or let go of a drag). Drawn from behind the cannon with a tilted track (opt crewView: Behind the cannon / Flat; the rules run on a flat board and `P(x,d)` places things on screen). The cannon rolls on to the next fort. Rocket barrage (Up, or tap its badge) loads as crabs are beaten, from level 2. Wins give card packs: 3 cards of a kind make an upgrade free. **My harbour**: win bricks and build 6 buildings in 3 steps each; computer captains attack every few battles (a shield takes the hit, or bricks and a building step are lost), and you can Counterattack on the spot (hold out 25 s, then smash their camp) or take Revenge later from the list; Raid their harbours for bricks; stars move you up 7 leagues. Workshop before each level: 4 upgrades (gold), 3 cannons (levels 1/5/10), 3 champions (1/4/8). Crabs pick a lane each wave; orange runners head for the side you are not on, shell crabs take 3 hits, a red ÷2 gate halves the crew (from level 3), forts mend when left alone (from level 6) and the Crab King calls helpers. Toughness per level is `e` in `level()`. Opts crewMove (Only while I press / All the time) and crewHard. Saves in `S.crew`. Trophies crew5, crew15 | First win of a level 24 + 2 per level (up to 40) + 20 for a boss; replays 12 instead of 24; a loss pays up to 12 |
| Laser Tag | Neon arena tag (`lasertag.js`, CPU game): teams 3v3 or free-for-all, 3 arenas, beams bounce off mirrors (raycast with up to 3 bounces), auto-aim Fire, Dodge dash, power-ups rapid/triple/shield, tagged = 3 s out; fog of war (opt tagFog, default on: view polygons for you + teammates, hidden rivals not drawn, aim range limited) |
| Star Knights | Original space battle (`starknights.js`): ship only moves while arrows are held, Fire = twin lasers auto-aiming ahead, Shield = pad pet (2 s, 6 s cooldown); 5 missions (asteroids, ice planet, void station, red nebula, Void Dreadnought boss: 4 generators then core); foes drone/bomber/turret/raider (cloaks); opts skStart, skHard; trophy starknights |
| Snack Stack | Stacker (`stack.js`): drop sliding sandwich layers, overhang falls off, perfect drops grow it back; opt stackMode classic/wobbly/tiny plate; trophy stack20 |
| Sinking Docks | Last one standing vs 3 CPUs (`sinkdock.js`, CPU game, powers, topdown): 5x6 planks shake then sink (rise again until 60 s; after 75 s all can sink), Hop over water; opt sinkSpeed; trophy sinkdock |
| Harbour Defenders | Tower defense (`defend.js`, grid taps + pad): 8 levels (`MAPS`, opt defMap: Sunny Beach, Palm Jungle where leaves hide enemies, Twin Docks with two roads, Snowy Bay with slippery ice, Volcano Pass where ash stops towers, Midnight Harbour with short sight, Candy Crossing with 6 spots, Kraken's Cove); beating one opens the next, 1 to 3 stars each in `S.defMap`, trophy `defmaps`; 6 to 9 build spots, 8 towers (cannon, ice, catapult, water pushes back, fire burns, lightning chains, laser beam, gold mine pays each wave) with 10 levels (level 10 shoots two enemies at once), extra hearts and Sell in the shop bar; tactics: a tower unlocks one per level up to level 6 (First in line, Most HP, Least HP, Closest, Fastest, Healers), chosen per tower with the Tactic button above the shop (`TAC`), can be turned off in defExtra; merging (`MIX`): two different towers become a new one, such as Water + Fire = Rock (10 recipes, the level is the middle of the two, frees a build spot, the Merge button next to Tactic), also in defExtra; 12 or 25 waves or Endless, with Crab Emperor bosses who call crabs to help; lobsters halve shots (fire and lightning go through), jellyfish heal the others; opts defHard, defMode, defTw (which towers), defTop (highest level 1 to 10), defFoe (which enemies; each kind off pays 15% less), defExtra (hearts, selling); Speed button (pad `pet`, X, or top right of the board) 1×/2×/3×; trophy defend |
| Spellpaw Duels | Turn-based pet battles (`petduel.js`, quiz): pick Fire/Water/Leaf/Heal, answer a question to cast; 3-right streak = SUPER spell hitting all; 1-3 owned pets attack each turn and earn pet XP; 5 battles + Grumblewood King (changes element); opts quiz + duelPets + duelHard; trophy petduel |
| Collection + Treasure track | `collect.js`: 50 pearl items and 10 gem items (generated coats/hats/face stickers/pets), collection prizes, and a 40-step Treasure track with 30 themes (A.TRACK_THEMES), each ending in its own hat |
| Wizard Isles | `wizard.js`: original math-wizard adventure; explore 4 zones, bump monsters for quiz battles (4 schools/elements), level up to learn spells, monsters join your team, 4 guardians open gates. Saved in S.wiz | v2: groups of up to 3 foes, switch fighters + potions (More menu), gear shop (wand/robe/hat) + potion shop, daily mailbox, Wizard Arena (4 CPU wizards, Z.arena, trophy wizarena), NPC quests per zone, 12 chests, pets evolve at lv8. Save S.wiz. Schools: fire ice storm water shadow astral grass (EL.beats arrays, SECOND map for 2nd spell). |
| Brainy Bots | `brainybots.js`: Boddle-style original. Customizable bot (Bot Shop, bot coins), home menu with Quiz Mode (16-level map, bosses), Pet Battles vs Baddies, Coin Catch arcade, Bot Racers; Knowledge Points ranks; daily Bot Pass quests. Saved in S.bots | v3: Bot Town street to walk (doors per mode, tap to walk in), Bot House (12 decorations, SV.house), daily login streak (SV.login, set on first update), learning path (Easy/Medium/Hard math adapts: 3 right up, 2 wrong down) and hints after a miss. |
| Tide Climb classic | The original game, unchanged, in `classic/index.html`. | none |
| Blast Grid online | The standalone Blast Grid site (`https://gamesr0ck.github.io/blast-grid/`) in a frame, for online play with friends on other devices (host a room, share the link). Needs the internet. | none |

## Everyday extras (`js/extras.js`, `js/home.js`)

- **Daily challenge**: one featured game a day (same for everyone on that date). Goal: top 2 in CPU games, otherwise reach 60% of your best. Prize: 50 gold + 10 per streak day (up to 7) and a mystery chest. Streak counts consecutive days.
- **Quests**: three small goals a day (play N games, win against CPUs, set a personal best, play a named game, finish a tournament, beat bosses, open a chest...). Claim each for gold and XP; claiming all three gives a bonus mystery chest.
- **Mystery chests**: 30% chance after a CPU win, plus daily challenge, all quests and a tournament gold cup. Open from "Mystery chests" on the arcade screen: a random coat, hat, face, pet or home furniture you don't own yet (Common / Rare / Epic), sometimes a pet treat. Five pieces of furniture only come from chests.
- **Tournament**: 5 random CPU games in a row. 10 / 6 / 3 / 1 points for 1st to 4th. 40+ points = gold cup (150 gold + chest), 28+ silver (90), 15+ bronze (50).
- **Two players on one screen**: Crab Pong, Lobster Hockey, Crab Soccer, Crab Sumo and Beach Volley have a "Me vs CPU / 2 players" choice. Player 2's on-screen buttons appear above the game; keyboard: Player 1 arrows + Enter, Player 2 W A S D + Space. No upgrades or power-ups in 2-player games, so it is fair.
- **Personal bests**: shown on every game card and start card; a "New record!" banner on the results card when you beat it.
- **How-to-play pictures**: a 3-second card (game picture, its buttons, two tips) before each game; tap or any button skips it. Can be turned off on the start card.
- **Sound and music**: made with Web Audio (no files). Sound and music buttons in the arcade header; mute button on every game screen.
- **Search and favourites**: search box and All / Favourites / Vs CPUs / On my own / 2 players filters above the games list; tap the star on a card to favourite it (favourites go first).
- **3D harbour and secret chests**: the climber picture on the arcade screen is a 3D dock drawn by a small hand-made renderer in `js/explore.js` (camera behind the climber). Walk with ◀ ▲ ▼ ▶ and Jump under it, or arrow keys / WASD / Space, and jump onto container stacks. Three secret chests hide each day, one around the harbour and two on the mainland; a glint shows when you are close, and walking onto one adds a mystery chest.
- **The big world and its festivals** (`js/world.js`): behind the dock there is a mainland about 40 times bigger than the dock, with ten places: Festival Square, the Travelling Fair, the Dock, Harbour Town, Whisper Woods, Sunny Farm, Mirror Lake, Stone Circle, Snowy Peak and Sunset Dunes. You start in front of Festival Square. The Map button shows every place (tap one to go there) and which places hide today's secret chests. Doors in town open the shop, home, Arena, trophies and pets, or a random game. Press Action (or E) to talk, play and go in. Festivals follow the calendar: Winter (December, January), Heart (February), Spring Egg (March, April), Summer Splash (June to August), Halloween (October) and the Harbour Fair (May, September, November). The whole mainland changes with them (snow and a frozen lake you can slide on in winter, orange trees in October). The Travelling Fair brings another season's festival and changes every 3 days. Each festival has a 45-second catching game, stalls, a free daily treat, and 15 treats a day hidden around the mainland that count towards that event's hats.
- **Stat books** (`js/books.js`): the Shop sells a book for every game with enemies (24 books). It shows the HP, damage, speed and more of the enemies, and the stats of your own weapons. The numbers come from the games themselves, so a book is always right.
- **Sailing and enemies**: the harbour is bigger (a 1000-long dock plus four islands with palm trees). Every sailboat by the dock can be boarded: walk into one, or stand next to it and press Board (or E), then sail with the arrows; Jump becomes Fire for the bow cannon, and Land (E) steps ashore on the dock or an island. Crabs chase you on land (jump on them), sharks ram the boat and three pirate ships (3 hits each) fire back. You have 5 hearts (one comes back every 12 s); lose them all and you are back at the start. Seagulls circle the dock and islands and dive at you (dodge, then jump on the dazed gull, or jump into it mid-dive), jellyfish drift at sea and sting the boat (cannon pops them), and a kraken boss with 10 hits lives in the far sea: its tentacles slam where a red ring shows and it squirts ink from further away. Enemies give gold (crab 3, gull 3, jellyfish 2, shark 4, pirate ship 15, kraken 40), up to 200 a day. Trophies: Set sail, Harbour hero, Pirate hunter. The "Enemies" button on the picture cycles Off, Few, Medium (default) and Lots (S.foesLv; each enemy has a tier).
- **My home**: a room to decorate (Home button). Buy furniture, wallpaper and floors with gold; tap a thing to pick it up, then tap a spot or use the arrow buttons to move it. Your climber and pet live there.
- **Houses**: in My home, the Houses tab sells 7 homes (Beach hut free; Houseboat 400; Treehouse 600, level 5; Lighthouse 900, level 10; Sand castle 1500, level 15; Underwater dome 2200, level 20; Space station 3500, level 30). Each has its own look and keeps its own furniture, wallpaper and floor; move between them any time.
- **Pet tricks and battle moves**: each kind of pet has its own 6 tricks (crabs scuttle and clap, birds loop and shower feathers, dragons breathe fire, ghosts vanish...) and its own Pet Brawl move (`A.petTricks`, `A.petMove` in `js/extras.js`), shown on the Pet tab in My home.
- **M key** jumps (or throws/acts) in every game and on the 3D dock, like Space.
- **Pet levels**: the pet you have with you earns pet XP from every game (levels 1 to 10). Each level adds 1% gold and a better chance that your pet finds bonus gold after a game, and unlocks a trick (tap your pet at home).

## Math breaks (`js/shell.js`)

The 🧮 Math button in the hub header (or "With math" on any start card) turns on math breaks in every game except the quiz games, which have their own Math setting. A math question (Easy, Medium or Hard, `S.mathLv`) pauses the game 8 seconds in and then every 30 seconds; each right answer adds 3 bonus gold to the result. Answer with taps, arrow keys, 1-4, or the pad arrows (Jump picks the top answer in games without an up button). Saved in `S.mathOn`.

## Themes (`js/theme.js`)

The 🎨 Theme button in the hub header picks Harbour, Space, Jungle, Snow, Candy or Volcano (saved in `S.skin`). A theme renames the arcade, recolours the page (CSS `data-skin` on `<html>`), changes the main screen's sky and sea, and draws a light effect over every game (`A.themeFX` from the shell: stars, leaves, snow, sprinkles or embers). Game names change with the theme (word swaps in `theme.js`, plus special names such as Ultimate Volcano Escape), textured game backgrounds (`A.bgFill`) use the theme's colours, and every other game is recoloured with a canvas CSS filter (toggle "Recolour every game" in the picker, `S.skinRecolor`). Reef Base Escape (`themed:true`) has its own palette, monster and boss names per theme.

## CPU difficulty

Every game with CPU opponents (and the Kraken) has a "How good are the CPUs?" picker on its start card: Easy, Normal, Hard or Super, remembered per game. It scales the CPUs' speed, reaction time and mistakes through `Arcade.tune(RIVALS)` (`js/core.js`). Gold is multiplied by 0.7 / 1 / 1.3 / 1.6.

**Match my level** (the default) makes each CPU game adjust to you: a skill value per game (`S.skill[id]`, 0 = Easy to 3 = Super, starting from the old picked level) goes up 0.25 when you win and down when you lose (0.25 for last place or a lost 1 vs 1, 0.08 for 2nd), and `A.cpu()` blends the Easy/Normal/Hard/Super numbers for that value. The results card says whether the CPUs will be harder or easier next time. **Play for fun** (`S.diffFun[id]`) keeps the level you pick fixed. Tournaments do not change your skill.

## Upgrades and avatar

Everything you buy lives on a separate **Shop** screen ("Open the shop" on the arcade screen, or Shop in the header), with tabs for Coats, Hats, Faces, Pets and Upgrades and a live preview of your climber. Trophies have their own screen too (Trophies button in the header, showing how many you have), with a progress bar and All / Earned / Still to get filters. The arcade screen itself shows your climber and the games, with a "Play a random game" button above the list.


- **Spring boots** (8 levels): higher jumps (and stronger raft dash), +7% per level.
- **Quick laces** (8 levels): faster movement, +7% per level.
- **Lucky charm** (8 levels): +15% gold per level.
- **Trophy hunter** (2 levels): trophies pay 25% more gold per level.
- **Golden touch** (3 levels): 8% chance per level to double the gold from a game.
- **Head start** (4 levels): every game with power-ups starts with a 1.5-second turbo per level.
- **Shell magnet** (3 levels): pulls coins, stars, shells and fish toward you.
- **Extra heart** (2 levels): one more life in Starfall Pier, Dockside Fishing and Lighthouse Keeper.
- **Treasure map** (3 levels): +5 bonus gold after every game per level.
- **Big net** (2 levels): wider star net in Starfall Pier and one more fish on the line in Dockside Fishing.
- **Air jump** (1 level): a second jump in mid-air in Clock Climb, Rooftop Dash and Starfall Pier.
- **Power-ups** (work in the CPU games: Clock Climb, Raft Rumble, Shell Scramble, Harbour Regatta, Pier Tug-of-War, Dock Sprint, Snowball Showdown, Splash Dive, Cube Paint (both modes), Hot Puffer, Musical Crates, Kraken Showdown, King of the Pier, Lobster Hockey, Cannon Clash, Crab Soccer, Treasure Hunt, Coin Rain; shared code is `Arcade.makePowers` in `js/core.js`):
  - **Ice blast** (E or 1, up to 3 per game): homing ice that freezes the nearest rival for 10 seconds.
  - **Storm cloud** (Q or 2, up to 2 per game): every rival moves at half speed for 6 seconds.
  - **Turbo boost** (R or 3, up to 2 per game): you go 60% faster for 5 seconds.
  - **Lightning zap** (F or 4, up to 2 per game): stuns every rival for 2 seconds.
  - **Mega freeze** (G or 5, up to 2 per game): freezes every rival for 5 seconds.
  - **Ink cloud** (V or 6, up to 2 per game): every rival is confused and goes the wrong way for 4 seconds.
  - **Whirlpool** (T or 7, up to 2 per game): spins every rival for 3 seconds and gives you a 3-second turbo.
  - **Automatic upgrades** (no button; work in every power-up game):
    - **Frost aura** (3 levels): rivals inside a ring around you move at half speed.
    - **Thunder charm** (3 levels): lightning stuns a random rival every 11 / 8 / 5 seconds.
    - **Auto-ice turret** (2 levels): fires ice at the nearest rival every 17 / 12 seconds (4-second freeze).
    - **Tide wave** (2 levels): every 14 / 10 seconds a wave sends every rival the wrong way briefly and slows them.
    - **Gull guard** (2 levels): a gull brings you a new bubble shield every 18 / 11 seconds (up to 3).
    - **Snow globe** (2 levels): every 20 / 14 seconds every rival freezes for 2 seconds.
    - **Rain cloud** (2 levels): slows a random rival for 4 seconds every 10 / 7 seconds.
    - **Hypno shell** (2 levels): the nearest rival goes the wrong way for 3 seconds every 15 / 10 seconds.
    - **Banana peels** (3 levels): you drop peels; rivals who step on one slip and stop.
    - **Shock boots** (2 levels): rivals who get too close get a 1-second shock.
    - **Revenge ice** (2 levels): 50% chance per level to fire ice straight back when a CPU freezes you.
    - **Bubble trap** (2 levels): traps the nearest rival in a bubble for 3 s every 14 / 10 s.
    - **Mini tornado** (2 levels): every 18 / 12 s all rivals go the wrong way, then slow down.
    - **Decoy dummy** (3 levels): 30% chance per level that CPU ice hits a decoy instead of you.
    - **Sandstorm** (2 levels): slows every rival for 4 s every 20 s (14 s).
    - **Black cat jinx** (2 levels): a random rival freezes for a moment every 9 s (6 s).
    - **Warm scarf** (3 levels): 30% chance per level that CPU ice melts before it reaches you.
    - **Lucky clover** (3 levels): 25% chance per level to break free at once when a CPU freezes you.
    - **Fog bank** (2 levels): fog mixes up the two nearest rivals' controls every 16 s (11 s).
    - **Anchor drop** (2 levels): a random rival is stuck under an anchor for 2.5 s every 15 s (10 s).
    - **Bee swarm** (2 levels): bees chase a rival and slow them every 14 s (10 s).
    - **Frostbite** (3 levels): your ice keeps rivals frozen 25% longer per level.
    - **Chain lightning** (2 levels): zaps every rival for 1 s every 17 s (10 s).
    - **Mud puddles** (2 levels): you leave mud behind you that slows rivals.
    - **Siren song** (2 levels): confuses and slows the rival furthest from you every 15 s (10 s).
    - **Quick thaw** (3 levels): you thaw 20% faster per level when a CPU freezes you.
    - **Crab army** (2 levels): two crabs scuttle off and pinch rivals every 16 s (10 s).
    - **Shrink ray** (2 levels): the nearest rival runs slowly for 5 s, every 15 s (8 s).
    - **Blizzard** (2 levels): slows every rival and freezes one, every 20 s (10 s).
    - **Sleepy dust** (2 levels): a random rival nods off for a moment every 10 s (6 s).
    - **Vortex** (2 levels): spins every rival round, every 20 s (12 s).
    - **Quicksand** (2 levels): a random rival sinks and slows, every 12 s (8 s).
    - **Stink bomb** (2 levels): slows and confuses every rival near you, every 9 s (6 s).
    - **Echo charm** (3 levels): 30% chance per level that a power-up you use keeps its charge.
    - **Sticky trail** (2 levels): you leave seaweed goo that slows rivals who step in it.
  - **Automatic helpers** (help you instead of hitting CPUs; own shop heading, `helper:true`, run in a wrapper at the end of `A.makePowers`):
    - Turbo burst (boost): 3-second turbo every 16/11/7 s.
    - Starfish star (star): every 24/16 s, 3 s where nothing can freeze, slow or ink you, plus turbo.
    - Power refill (refill): +1 charge of a random button power you own every 22/14 s.
    - Fresh water (cleanse): washes off slow and ink every 6/3 s.
    - Shell armour (armor): +1 bubble shield per level at the start.
    - Second wind (wind): turbo (2 s per level) when a freeze wears off.
    - Lucky comet (comet): +5 gold every 30/20 s.
    - Calm mind (calm): ink on you wears off faster.
    - Time warp (warp): every 25/18 s rivals slowed 3 s and you get a 3 s turbo.
    - Rocket boots (rocket): cancels a slow with a turbo (8/6 s cooldown).
  - More automatic upgrades against CPUs: Hot pepper (pepper, a rival goes the wrong way 2 s), Hailstorm (hail, all slowed + one frozen), Puffer mines (mine, dropped behind you; touching one freezes a rival 2 s).
  - Round (Dec 12): Jelly sting (jellysting, freezes a random rival 1 s), Bubble trap (bubtrap, traps a rival 2.5 s), Confetti cannon (confetti, every rival reversed 1 s); helpers Piggy bank (piggy, 3 gold per level every 20 s), Guardian turtle (guard, unfreezes you, cooldown), Ghost step (ghoststep, 4 s immune).
  - **Deep freeze** (2 levels): your ice freezes 3 seconds longer per level.
  - **Mirror shield** (passive): ice your shield blocks bounces back at the thrower.
  - **Bubble shield** (up to 2): CPUs throw ice back at you (3-second freeze); each shield level blocks one.
- Eight coat colours are free; five special coats (stripes, sunset, polka dots, rainbow, gold) cost 120 to 450 gold. Sixteen hats (30 to 320 gold) eight faces (glasses, shades, star eyes, hero mask and more), and nine pets that follow you in every game (crab, seagull, turtle, dock cat, puffin, sea dragon, octopus, fog ghost). Plus wizard, cowboy, winter, ninja band, jester and painter beret hats; galaxy, camo, lava, frost, zebra and checker coats; a monocle; sombrero, graduation cap and shell crown hats; hearts and leopard coats; wink and rosy-cheek faces; and jellyfish, robo-crab, rubber duck bumblebee, baby seal and frog pets; viking, tiara and sailor hats; scales and tuxedo coats; swim goggles and a sea beard. Storm, Turbo, Zap, Ink and Bubble shield now go to 3 levels.

## Levels

Every game gives XP: 20 for playing, +30 / +15 / +5 for 1st / 2nd / 3rd against CPUs, up to +60 from the gold you won, and +10 for a new best. Level n needs 100 + 40×(n−1) XP. Each level up pays 20 × level gold and adds +1% gold from every game. Some looks unlock by level instead of gold: Laurel wreath (5), Little comet pet (10), Star halo (15), Golden crab pet (20), Legend crown (25), Cosmic helmet (30), Tiny UFO pet (35), Fire crown (40), Mini kraken pet (45), Tide crown (50), Sea king trident (55), Star whale pet (60), Aurora crown (65), Ice dragon pet (70), Diamond crown (75), Unicorn fish pet (80), Star crown (85), Sea serpent pet (90). The level and XP bar sit next to the gold purse; XP is saved as `xp` in the save data.

## Trophies

80 trophies (in `Arcade.TROPHIES`, `js/core.js`) are checked after every game and pay gold when earned: win CPU games, reach height or score targets, play every game, own lots of items, max an upgrade, beat the Kraken.

## Layout

- `index.html`: the hub and game screen.
- `css/arcade.css`: styles.
- `js/core.js`: save data, upgrade costs, avatar and hat drawing.
- `js/shell.js`: game runner (loop, input, pause, results and gold payout).
- `js/hub.js`: locker, game list and upgrade shop.
- `js/games/*.js`: one file per game, each calling `Arcade.register({...})`.
- `classic/index.html`: the original Tide Climb.

CPU difficulty for Clock Climb is in the `RIVALS` table at the top of `js/games/climb.js` (`think` is the pause after each landing, `pace` scales run speed, `err` is the chance of a sloppy jump).

## Playing without a keyboard

Every game shows on-screen buttons under the play area (arrows, jump/action and any power-ups you own), and they work with a mouse or a touch screen. Tap-and-click games (Crab Bonk, Bubble Pop, the grid puzzles) also take clicks on the board. The "Buttons" switch in the arcade header (saved as `pad` in the save data) hides them for keyboard players.
| Quiz Tag, Lava Rise, Fish Frenzy, Farm Chain, Knock Dock, Sky Steps | `quizmodes.js`: Gimkit-style quiz games (own versions). Shared QB question box + drawChoose shop. quiztag/lavarise/knockdock are CPU games (A.tune, CPU_GAMES); fishfrenzy/farmchain are 3-minute solo economy games. Harbour Defenders has opt defMode (12 waves / Endless / 25 waves). Sky Steps now lives in skysteps.js (uses A.QM helpers from quizmodes.js): 4 zones incl. space (low gravity), ice, wind, mushrooms, ladders/ropes, coins + hat stand (S.sky), ghost of best run (per course/mode), opt skyHard (Normal/Hard/Lava rising), opt skyCourse (Classic/Daily), birds/snowballs/meteors + robot boss at the top, jetpacks, springs, teleporters, secret chests, speedrun medals, hat/trail shop with paging, pet buddy, 2-player split screen (twoP). |
