// Sizes, palette and layout anchors of the signal room. One place, so every drawing agrees.

export const W = 1280;
export const H = 720;

export const PAL = {
  wallTop: '#1b2733',
  wallLow: '#0b131b',
  floor: '#241d18',
  floorLit: '#4a3728',
  sea: '#0a1725',
  seaLow: '#132c3d',
  horizon: '#3d5a6b',
  brass: '#c79a4e',
  brassDark: '#6d4f21',
  iron: '#1a1e23',
  ember: '#e0641f',
  flame: '#f6c86a',
  lampGlow: 'rgba(246,200,106,0.85)',
  ink: '#e8ddc8',
  inkDim: '#8d8877',
  paper: '#d9cba6',
  coat: '#16202a',
  rim: '#f0c987',
};

// Where the painted things sit. x/y are the anchor of each object.
export const LAY = {
  floorLine: 430,
  stove: { x: 70, y: 330, w: 180, h: 250 },
  nix: { x: 300, y: 545 },
  desk: { x: 430, y: 470, w: 180, h: 140 },
  ledger: { x: 440, y: 452, w: 92, h: 48 },
  chart: { x: 545, y: 455, w: 62, h: 34 },
  wren: { x: 505, y: 690 },
  lamp: { x: 700, y: 250, r: 85 },
  pedestal: { x: 645, y: 430, w: 110, h: 130 },
  plate: { x: 655, y: 452, w: 90, h: 56 },
  key: { x: 820, y: 210, w: 140, h: 140 },
  clock: { x: 890, y: 120, r: 40 },
  window: { x: 1000, y: 60, w: 215, h: 370 },
  // The stair hatch down to the pier, and the card Nix pinned above the desk.
  steps: { x: 792, y: 500, w: 200, h: 196 },
  note: { x: 428, y: 140, w: 176, h: 134 },
};

// The pier outside: sea, deck, the tender that brings the watch number back.
export const PIER = {
  horizon: 300,
  deck: 470,
  tender: { x: 880, y: 366, w: 300, h: 108 },
  board: { x: 946, y: 268, w: 172, h: 84 },
  post1: { x: 700, y: 470 },
  post2: { x: 828, y: 470 },
};

// The station's number, read from three places in the room.
export const POINT_NUMBER = { tideHour: 2, depth: 3, lampNo: 1 };
export const POINT_CODE = '231';
