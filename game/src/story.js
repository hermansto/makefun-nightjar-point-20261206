// The game itself: what the room remembers, what Nix remembers, and how the puzzle works.
//
// The old signal takes three numbers — the tide hour, the sounding in fathoms and the
// lamp's own number — and the old order is: dry the wick, oil the reservoir, light,
// then send. Nothing here is a combination puzzle; every step is read out of the room.
import { POINT_CODE, POINT_NUMBER, LAY } from './config.js';

const OIL = { id: 'oil', label: 'Oil tin', icon: 'oil' };
const WET_WICK = { id: 'wick', label: 'Wick', icon: 'wick' };
const DRY_WICK = { id: 'wick', label: 'Dry wick', icon: 'wick' };

/** A fresh night at Nightjar Point. */
export function createStory() {
  return {
    screen: 'title',
    line: { speaker: 'Nix', text: 'Wren. You are early. The Point has been dark since the bar went under.' },
    held: null,
    keyed: '',
    items: [OIL, WET_WICK],
    flags: {
      hasReadLedger: false,
      hasReadChart: false,
      hasReadClock: false,
      hasSeenPlate: false,
      wickDry: false,
      oilFilled: false,
      wickInstalled: false,
      wickWet: false,
      lampLit: false,
      litWetTried: false,
      wrongCode: false,
      shipAnswered: false,
      talkedToNix: false,
    },
  };
}

function say(story, speaker, text) {
  story.line = { speaker, text };
}

function heldItem(story) {
  return story.held ? story.items.find((i) => i.id === story.held) : null;
}

/** Nix's line changes with what you have actually done. He remembers. */
function nixLine(story) {
  const f = story.flags;
  if (f.shipAnswered) return 'There she is, answering. Go sleep, Wren. I will keep the watch.';
  if (f.wrongCode) return 'The Point did not answer. Read the ledger, not your memory.';
  if (f.litWetTried) return 'You lit her wet. She smoked out, exactly like the keeper before you.';
  if (f.lampLit) return 'Lit, is she. Now send her the number and she will talk to the bar.';
  if (f.oilFilled && f.wickInstalled) return 'She is dressed. Open the valve and let her burn.';
  if (f.oilFilled) return 'Oil is in her. Now she wants a wick, and a dry one.';
  if (f.wickDry) return 'That wick smells like a lamp already. Good work.';
  if (f.talkedToNix) return 'You have asked me once tonight already. The ledger keeps the old way.';
  return 'Wren. You are early. The Point has been dark since the bar went under.';
}

/** Use whatever the player clicked. Returns nothing; the story keeps its own state. */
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
        say(story, 'Wren', 'Cold as a stone. The old order is in the ledger: dry, oil, flame, send.');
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

    case 'ledger':
      f.hasReadLedger = true;
      say(
        story,
        'Ledger',
        f.hasReadChart || f.hasReadClock
          ? 'Same as before: three numbers, and dry before oil.'
          : 'In Nix his hand: three numbers — tide hour, sounding in fathoms, the lamp own number. Then dry, oil, flame, send.',
      );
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
      else say(story, 'Signal key', 'Four keys and a lever. Give the Point its number, then throw the lever.');
      break;

    case 'window':
      if (f.shipAnswered) say(story, 'Wren', 'There is her answering lantern. Two, three, one, and the sea says it back.');
      else say(story, 'Wren', 'Black water, a few stars, and the bar light is out.');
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

/** One digit typed on the brass panel. */
export function typeDigit(story, digit) {
  if (story.keyed.length < 3) story.keyed += String(digit);
}

/** Throw the lever. The Point answers only to its own number. */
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
  if (story.keyed === POINT_CODE) {
    f.shipAnswered = true;
    say(story, 'Nix', 'There she is, answering. Two, three, one — she heard you, Wren.');
  } else {
    f.wrongCode = true;
    say(story, 'Signal key', 'Silence. The Point does not know that number.');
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
