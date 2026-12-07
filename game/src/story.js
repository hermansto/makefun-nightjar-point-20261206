// The story, in two acts. Act one is the room: dry the wick, oil her, light her.
// Act two is the pier below: the lit lamp is what makes the relief tender answer, and
// the tender flashes back a watch number that is written nowhere in the room. That number
// is the only thing the signal key will take, so each act needs the other one.
import { POINT_NUMBER, POINT_CODE, LAY } from './config.js';

const OIL = { id: 'oil', label: 'Oil tin', icon: 'oil' };
const WET_WICK = { id: 'wick', label: 'Wick', icon: 'wick' };
const DRY_WICK = { id: 'wick', label: 'Dry wick', icon: 'wick' };

/** The watch number the relief flashes back. Nothing in the station shows a four. */
export const RELIEF_CODE = '413';

/** A fresh night at Nightjar Point. */
export function createStory() {
  return {
    screen: 'title',
    act: 1,
    line: { speaker: 'Nix', text: 'Wren. You are early. The Point has been dark since the bar went under.' },
    held: null,
    keyed: '',
    reliefCode: RELIEF_CODE,
    noteOpen: false,
    items: [OIL, WET_WICK],
    flags: {
      hasReadLedger: false,
      hasReadChart: false,
      hasReadClock: false,
      hasSeenPlate: false,
      hasReadNote: false,
      wickDry: false,
      oilFilled: false,
      wickInstalled: false,
      wickWet: false,
      lampLit: false,
      litWetTried: false,
      wrongCode: false,
      ownNumberTried: false,
      shipAnswered: false,
      talkedToNix: false,
      tiedLine: false,
      lampFlashing: false,
      sawRelief: false,
    },
  };
}

function say(story, speaker, text) {
  story.line = { speaker, text };
}

function heldItem(story) {
  return story.held ? story.items.find((i) => i.id === story.held) : null;
}

/** Nix's line changes with what you have actually done, in both acts. He remembers. */
function nixLine(story) {
  const f = story.flags;
  if (f.shipAnswered) return 'She rang it back. Four, one, three, and the relief has the watch. Sleep, Wren.';
  if (f.ownNumberTried) return 'Two, three, one is us. The relief answers to her own number, not ours.';
  if (f.wrongCode) return 'The Point did not answer. The relief keeps her own watch number; read her board.';
  if (f.sawRelief) return 'Four, one, three. Key it up here and throw the lever, and this station sleeps.';
  if (f.lampFlashing) return 'She is flashing. Tie her line and read her board before the swell turns her.';
  if (f.litWetTried) return 'You lit her wet. She smoked out, exactly like the keeper before you.';
  if (f.lampLit) return 'Lit, is she. Take the lantern down the steps; the relief will not answer a dark Point.';
  if (f.oilFilled && f.wickInstalled) return 'She is dressed. Open the valve and let her burn.';
  if (f.oilFilled) return 'Oil is in her. Now she wants a wick, and a dry one.';
  if (f.wickDry) return 'That wick smells like a lamp already. Good work.';
  if (f.talkedToNix) return 'You asked me once tonight already. My card is on the wall, and the ledger keeps the old way.';
  return 'Wren. You are early. The Point has been dark since the bar went under.';
}

/** Use whatever the player clicked in the room. */
export function interact(story, id) {
  const f = story.flags;
  const held = heldItem(story);
  switch (id) {
    case 'lamp': {
      if (f.lampLit) {
        say(story, 'Wren', 'She burns steady. Do not let the oil run low.');
      } else if (held && held.id === 'wick') {
        if (held.label === 'Dry wick') {
          const replacing = f.wickInstalled && f.wickWet;
          f.wickInstalled = true;
          f.wickWet = false;
          say(
            story,
            'Wren',
            replacing
              ? 'The dry wick goes in, and the damp one out. She is ready.'
              : 'The wick goes in dry and tight. She only wants oil now.',
          );
        } else if (f.wickInstalled) {
          say(story, 'Wren', 'That damp wick is already in her. Dry it first, then try again.');
        } else {
          f.wickInstalled = true;
          f.wickWet = true;
          say(story, 'Wren', 'The wick goes in, damp as it was. Nothing says it will not smoke.');
        }
      } else if (held && held.id === 'oil') {
        if (f.oilFilled) {
          say(story, 'Wren', 'She is full to the collar already.');
        } else {
          f.oilFilled = true;
          say(story, 'Wren', 'Oil in the reservoir, to the collar. She is heavy for it.');
        }
      } else if (f.wickInstalled && f.oilFilled) {
        if (f.wickWet) {
          f.litWetTried = true;
          say(story, 'Wren', 'The wick smokes and dies. She wants a dry wick, and I told you so.');
        } else {
          f.lampLit = true;
          say(story, 'Wren', 'The valve opens and she takes. The Point is lit at last.');
        }
      } else if (f.oilFilled && !f.wickInstalled) {
        say(story, 'Wren', 'Oil and no wick. Nix said the wick comes first, even dry.');
      } else if (f.wickInstalled && !f.oilFilled) {
        say(story, 'Wren', 'A wick in her and she is dry as a bone. The oil tin is in your hand.');
      } else {
        say(story, 'Wren', 'Cold as a stone. The order is on Nix his card: dry, oil, flame, then the pier.');
      }
      break;
    }

    case 'stove':
      if (held && held.id === 'wick') {
        f.wickDry = true;
        story.items = story.items.map((i) => (i.id === 'wick' ? DRY_WICK : i));
        say(story, 'Wren', 'Over the embers it goes, and back dry and sweet-smelling.');
      } else if (held && held.id === 'oil') {
        say(story, 'Wren', 'Oil by the fire? Keep that tin away from the flame.');
      } else {
        say(story, 'Wren', 'The embers are still alive from the night watch. A wick would dry in a minute.');
      }
      break;

    case 'note':
      f.hasReadNote = true;
      story.noteOpen = !story.noteOpen;
      say(
        story,
        'Nix his card',
        'Wick, oil, flame, then the relief. The last box he never filled in, because the relief fills it.',
      );
      break;

    case 'ledger':
      f.hasReadLedger = true;
      story.screen = 'log';
      story.act = 1;
      say(story, 'Watch log', 'Open on the desk: the order of the night, our three readings, and her empty boxes.');
      break;

    case 'logclose':
      story.screen = 'play';
      say(story, 'Watch log', 'Closed. The order holds: dry, oil, flame, then the relief. Her number is the last box.');
      break;

    case 'herbox':
      say(story, 'Watch log', 'Empty, and hers to fill. She flashes it from her board on the pier.');
      break;

    case 'chart':
      f.hasReadChart = true;
      say(story, 'Chart', 'Soundings of the bar: three fathoms under the red line. Three, and not a fathom more.');
      break;

    case 'clock':
      f.hasReadClock = true;
      say(story, 'Tide clock', 'Tide hour: two. High water twice a night, and the bar talks loudest at two.');
      break;

    case 'plate':
      f.hasSeenPlate = true;
      say(story, 'Brass plate', 'Lamp No. ' + POINT_NUMBER.lampNo + '. This one has always been No. ' + POINT_NUMBER.lampNo + '.');
      break;

    case 'key':
      if (f.shipAnswered) say(story, 'Wren', 'She has her answer. Leave the key alone.');
      else if (!f.lampLit) say(story, 'Signal key', 'Dead until she burns. A dark lamp sends nothing.');
      else say(story, 'Signal key', 'Four keys and a lever. Key what the relief flashes, then throw the lever.');
      break;

    case 'window':
      if (f.shipAnswered) say(story, 'Wren', 'Her lantern is down, and the tender gone quiet behind it.');
      else if (f.lampLit) say(story, 'Wren', 'Black water, a few stars. Something out there has seen the Point come up.');
      else say(story, 'Wren', 'Black water, a few stars, and the bar light is out.');
      break;

    case 'steps':
      if (f.lampLit) {
        story.screen = 'pier';
        story.act = 2;
        say(story, 'Wren', 'The hatch is warm to the hand. Down to the pier, then.');
      } else {
        say(story, 'Wren', 'The steps down to the pier are black. Not until she burns.');
      }
      break;

    case 'nix': {
      const line = nixLine(story);
      f.talkedToNix = true;
      say(story, 'Nix', line);
      break;
    }

    default:
      break;
  }
}

/** Act two: what the pier answers to. */
export function interactPier(story, id) {
  const f = story.flags;
  switch (id) {
    case 'line':
      if (f.tiedLine) {
        say(story, 'Wren', 'She rides easy on the line now. Two turns and she is not going anywhere.');
      } else if (!f.tiedLine && f.lampLit) {
        f.tiedLine = true;
        f.lampFlashing = true;
        say(story, 'Wren', 'Two turns round the post, and her lantern comes up. She has seen the Point.');
      } else {
        say(story, 'Wren', 'A slack line and a dark station. She will not come in for nothing.');
      }
      break;

    case 'board':
      if (f.shipAnswered) {
        say(story, 'Relief board', 'Dark again. The number was hers, and the watch is taken.');
      } else if (f.lampFlashing) {
        f.sawRelief = true;
        say(story, 'Relief board', 'Her watch number, lit: four, one, three. Not the Point own number; hers.');
      } else {
        say(story, 'Relief board', 'Dark boards. The tender has not been called yet.');
      }
      break;

    case 'tender':
      if (f.lampFlashing) {
        say(story, 'Wren', 'Her crew is asleep below, but the lamp is up and the board is lit.');
      } else {
        say(story, 'Wren', 'The relief tender, riding at her mooring. Waiting on a lit Point.');
      }
      break;

    case 'steps':
      story.screen = 'play';
      story.act = 1;
      say(story, 'Wren', 'Back up the steps, out of the wind.');
      break;

    default:
      break;
  }
}

/** One digit typed on the brass panel. */
export function typeDigit(story, digit) {
  if (story.keyed.length < 3) story.keyed += String(digit);
}

/** Throw the lever. The relief answers only to the number on her own board. */
export function send(story) {
  const f = story.flags;
  if (f.shipAnswered) {
    say(story, 'Nix', 'She has her answer. Leave the key alone.');
    return;
  }
  if (!f.lampLit) {
    say(story, 'Signal key', 'Dead until she burns. A dark lamp sends nothing.');
    return;
  }
  if (story.keyed === RELIEF_CODE) {
    f.shipAnswered = true;
    // The answer is out on the water, so the last beat of the night is the pier, not the panel.
    story.screen = 'pier';
    story.act = 2;
    say(story, 'Nix', 'She takes it. Four, one, three. Go down and watch her lamp dip.');
  } else if (story.keyed === POINT_CODE) {
    f.ownNumberTried = true;
    say(story, 'Signal key', 'Our own number. She is not the Point; she keeps her own watch.');
  } else {
    f.wrongCode = true;
    say(story, 'Signal key', 'Silence. The relief does not know that number.');
  }
}

/** Which brass key (or the lever) sits under the pointer. */
export function keyPanelHit(x, y) {
  const { x: px, y: py, w } = LAY.key;
  for (let i = 0; i < 4; i++) {
    const cx = px + 30 + (i % 2) * 46;
    const cy = py + 66 + Math.floor(i / 2) * 40;
    if ((x - cx) ** 2 + (y - cy) ** 2 <= 20 * 20) return { digit: i + 1 };
  }
  if (x >= px + w - 44 && x <= px + w - 12 && y >= py + 66 && y <= py + 116) return { send: true };
  return null;
}

/** Pick up (or put down) one of the two carried things, and say so. */
export function toggleHold(story, id) {
  story.held = story.held === id ? null : id;
  if (story.held) {
    const item = story.items.find((i) => i.id === story.held);
    say(story, 'Wren', 'The ' + item.label.toLowerCase() + ' in hand.');
  } else {
    say(story, 'Wren', 'Hands empty again.');
  }
}
