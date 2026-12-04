# Tide Climb

A small browser game: shipping containers fall and stack on a dock while the tide rises. Jump and wall-jump your way up the stack to stay above the water. Your score is the highest point you reach (in metres), and your best score is saved in the browser.

## Play

Open `index.html` in any modern browser. No build step or dependencies.

## Tweaking

The whole game lives in `index.html`. Physics constants (`G`, `JUMP`, `MAXV`) sit near the top of the script; tide speed and container spawn rate are in `step()`.
