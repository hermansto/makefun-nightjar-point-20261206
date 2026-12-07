// Staged frames for the screenshots: four different places in one night, not four
// portraits of the same room. ?shot=<name>&seed=1 puts the game in a known state and
// freezes the clock, so a shot renders identically every time it is asked for.
import { createStory, interact, interactPier, typeDigit, send } from './story.js';
import { LAY, PIER } from './config.js';
import { LOG } from './log-page.js';

export const SHOT_NAMES = ['lit', 'log', 'pier', 'end'];

/** Freeze time so a shot renders identically every time it is asked for. */
export const FROZEN_TIME = 3.2;

function solveRoom(story) {
  interact(story, 'note');
  interact(story, 'ledger');
  interact(story, 'chart');
  interact(story, 'clock');
  interact(story, 'plate');
  story.flags.wickDry = true;
  story.flags.oilFilled = true;
  story.flags.wickInstalled = true;
  story.flags.lampLit = true;
  story.items = story.items.map((i) => (i.id === 'wick' ? { ...i, label: 'Dry wick' } : i));
  // Reading the log is what puts the game on the page view; the shot chooses its own screen.
  story.screen = 'play';
  story.act = 1;
  story.line = { speaker: 'Nix', text: 'Lit, is she. Now down the steps; the relief will not answer a dark Point.' };
}

/**
 * Build the story state and pointer position for a named shot.
 * The pointer position is a real point on a real hotspot, so the hover ring,
 * the label and the drawn cursor in the screenshot are the game's own doing.
 */
export function stageShot(name, seed = 1) {
  const story = createStory();
  story.screen = 'play';
  let mouse = { x: -100, y: -100 };

  if (name === 'lit') {
    // Act one, finished: lamp lit, her coat still on, the steps to the pier now open.
    solveRoom(story);
    interact(story, 'nix');
    story.line = { speaker: 'Nix', text: 'Lit, is she. Now down the steps; the relief will not answer a dark Point.' };
    story.held = 'oil';
    mouse = { x: LAMP_X, y: LAMP_Y };
  }

  if (name === 'log') {
    // The sheet on the desk: the whole night on one page, and her three empty boxes.
    solveRoom(story);
    interact(story, 'ledger');
    story.line = { speaker: 'Watch log', text: 'The order of the night, our three readings, and her boxes still empty.' };
    mouse = { x: LOG_HER_BOX_X, y: LOG_HER_BOX_Y };
  }

  if (name === 'pier') {
    // Act two: the line is made fast, the tender's board has flashed her watch number.
    solveRoom(story);
    story.screen = 'pier';
    story.act = 2;
    interactPier(story, 'line');
    interactPier(story, 'board');
    story.held = null;
    mouse = { x: PIER_BOARD_X, y: PIER_BOARD_Y };
  }

  if (name === 'key') {
    // Back up in the room with the number the pier gave, keyed but not sent.
    solveRoom(story);
    story.flags.tiedLine = true;
    story.flags.lampFlashing = true;
    story.flags.sawRelief = true;
    story.flags.hasReadNote = true;
    story.noteOpen = true;
    typeDigit(story, 4);
    typeDigit(story, 1);
    typeDigit(story, 3);
    interact(story, 'nix');
    story.line = { speaker: 'Nix', text: 'Four, one, three. Key it, and throw the lever.' };
    mouse = { x: KEY_X, y: KEY_Y };
  }

  if (name === 'end') {
    solveRoom(story);
    story.flags.tiedLine = true;
    story.flags.lampFlashing = true;
    story.flags.sawRelief = true;
    typeDigit(story, 4);
    typeDigit(story, 1);
    typeDigit(story, 3);
    send(story);
    // Down on the pier, with her lantern on its way down the mast.
    story.line = { speaker: 'Nix', text: 'Her lamp dips. The relief has the watch, Wren. Sleep.' };
    mouse = { x: PIER_TENDER_X, y: PIER_TENDER_Y };
  }

  void seed;
  return { story, mouse };
}

// The real anchors, kept here so the pointer lands on something clickable.
const LAMP_X = LAY.lamp.x + 104;
const LAMP_Y = LAY.lamp.y + 46;
const PIER_BOARD_X = PIER.board.x + 60;
const PIER_BOARD_Y = PIER.board.y + 70;
const KEY_X = LAY.key.x + 30;
const KEY_Y = LAY.key.y + 66;
const NIX_X = LAY.nix.x + 40;
const NIX_Y = LAY.nix.y - 150;
const LOG_HER_BOX_X = LOG.hers.x + 38;
const LOG_HER_BOX_Y = LOG.hers.y + 68;
const PIER_TENDER_X = PIER.tender.x + 152;
const PIER_TENDER_Y = PIER.tender.y - 120;
