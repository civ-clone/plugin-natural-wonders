// Each pixel-art pack's tile, by the pack's id, and where the wonders' 32 by 32 design lies in it (`drawWonders.js`):
//  `x = ox + designX * sx`, `y = oy + designY * sy`. `dir` is where in `art/` the pack's sprites are.
//  - the square pack's, as the design is;
//  - the hexagonal pack's, a little smaller, standing on the hexagon's lower sides as the pack's mountains do;
//  - the isometric pack's, wider than tall, standing in the diamond's lower half as the pack's mountains do.
const frames = {
  'civ1-pixelart': {
    dir: '',
    width: 32,
    height: 32,
    ox: 0,
    oy: 0,
    sx: 1,
    sy: 1,
  },
  'hex-pixelart': {
    dir: 'hex',
    width: 32,
    height: 36,
    ox: 2,
    oy: 4,
    sx: 0.875,
    sy: 0.875,
  },
  'iso-pixelart': {
    dir: 'iso',
    width: 64,
    height: 32,
    ox: 12,
    oy: 4,
    sx: 1.25,
    sy: 0.75,
  },
};

module.exports = { frames };
