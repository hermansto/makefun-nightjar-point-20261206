# Nightjar Point

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/hermansto/makefun-nightjar-point-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/hermansto/makefun-nightjar-point-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click night at a coastal signal station, written for the
[make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000) bounty
*Make the best point and click game*.

The Point's lamp has been dark since the bar went under. Nix, the keeper who is
not on watch any more, sits by the stove and remembers. Wren has the oil, the
wick, and one night to put the station back together.

## The game

- A painted signal room at night: brass lamp, iron stove, ledger desk, tide
  clock, brass key panel, and a window on the sea.
- Nine hotspots, each with its own line, and a pointer that names what it is
  over before you click.
- Two things to carry: a tin of oil and a wick. The wick has to be dried at the
  stove before it will hold a flame.
- One puzzle, read out of the room rather than guessed: the old signal is three
  numbers — the tide hour, the sounding in fathoms, and the lamp's own number —
  and they have to be keyed on the brass panel and sent with the lever.
- Nix remembers. Light the lamp with a wet wick and he will mention it; send the
  wrong number and he will tell you to read the ledger, not your memory.
- Mouse and keyboard: click anything, or Tab between hotspots, Enter to use,
  `1`/`2` to pick up a thing, `1`–`4` and Enter on the key panel.

No network calls, no external fonts, no image or audio files: the room, the
figures, the rain and the sounds are all drawn and synthesised from code.

## Run it

```sh
node serve.mjs 8080
# open http://127.0.0.1:8080/game/
```

Screenshots are staged deterministically: `?shot=play`, `?shot=puzzle`,
`?shot=end`, `?shot=title` (each with `&seed=1`).

## Hand in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` to the output directory and writes
`dossier.json`.

## Layout

```
game/index.html          page shell, canvas, the spoken status line
game/src/main.js         boot, input, frame loop
game/src/scene.js        the painted room
game/src/character.js    Wren and Nix
game/src/hotspots.js     what can be clicked, hover ring, label, cursor
game/src/dialogue.js     the one-line speech box
game/src/inventory.js    the carried items
game/src/story.js        state, dialogue, puzzle, what Nix remembers
game/src/shots.js        staged frames for the screenshots
game/src/audio.js        oscillator sounds
game/src/random.js       seeded grain and rain
game/src/config.js       sizes, palette, layout, the Point's number
main.ts                  copies the entry to the output and writes the dossier
```

MIT licensed. Art and code original to this entry.
