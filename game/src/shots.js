// Staged frames for the screenshots: same room, same numbers, every run.
// ?shot=title|play|puzzle|end puts the game into a known state and freezes the clock.
import { createStory, interact, typeDigit, send } from './story.js';

export const SHOT_NAMES = ['title', 'play', 'puzzle', 'end'];

/** Freeze time so a shot renders identically every time it is asked for. */
export const FROZEN_TIME = 3.2;

/**
 * Build the story state and pointer position for a named shot.
 * The pointer position is a real point on a real hotspot, so the hover ring,
 * the label and the drawn cursor in the screenshot are the game's own doing.
 */
export function stageShot(name, seed = 1) {
  const story = createStory();
  story.screen = 'play';
  let mouse = { x: -100, y: -100 };

  if (name === 'title') {
    story.screen = 'title';
  }

  if (name === 'play') {
    // Fresh night: the room is dark, the lamp is cold, and Nix is talking.
    interact(story, 'nix');
    mouse = { x: 690, y: 292 };
  }

  if (name === 'puzzle') {
    // Everything read, the lamp burning, the number keyed but not yet sent.
    interact(story, 'ledger');
    interact(story, 'chart');
    interact(story, 'clock');
    interact(story, 'plate');
    interact(story, 'nix');
    story.flags.wickDry = true;
    story.flags.oilFilled = true;
    story.flags.wickInstalled = true;
    story.flags.lampLit = true;
    story.items = story.items.map((i) => (i.id === 'wick' ? { ...i, label: 'Dry wick' } : i));
    typeDigit(story, 2);
    typeDigit(story, 3);
    typeDigit(story, 1);
    story.line = { speaker: 'Nix', text: 'Two, three, one. The Point own number, if memory serves.' };
    mouse = { x: 866, y: 276 };
  }

  if (name === 'end') {
    interact(story, 'ledger');
    interact(story, 'chart');
    interact(story, 'clock');
    interact(story, 'plate');
    interact(story, 'nix');
    story.flags.wickDry = true;
    story.flags.oilFilled = true;
    story.flags.wickInstalled = true;
    story.flags.lampLit = true;
    story.items = story.items.map((i) => (i.id === 'wick' ? { ...i, label: 'Dry wick' } : i));
    typeDigit(story, 2);
    typeDigit(story, 3);
    typeDigit(story, 1);
    send(story);
    mouse = { x: 1030, y: 196 };
  }

  void seed;
  return { story, mouse };
}
