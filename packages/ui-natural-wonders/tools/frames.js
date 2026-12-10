// Each pixel-art pack's tile, by the pack's id, and where the wonders' 32 by 32 design lies in it (`drawWonders.js`):
//  `x = ox + designX * sx`, `y = oy + designY * sy`. `dir` is where in `art/` the pack's sprites are.
//  - the square pack's, as the design is;
//  - the hexagonal pack's, a little smaller, standing on the hexagon's lower sides as the pack's mountains do;
//  - the isometric pack's, wider than tall, standing in the diamond as the pack's mountains do.
// `shape` is the tile's outline: nothing is drawn outside it, as the packs draw nothing outside theirs, so a wonder
//  never paints over a neighbouring square.
const frames = {
  'civ1-pixelart': {
    dir: '',
    shape: 'square',
    width: 32,
    height: 32,
    ox: 0,
    oy: 0,
    sx: 1,
    sy: 1,
  },
  'hex-pixelart': {
    dir: 'hex',
    shape: 'hexagon',
    width: 32,
    height: 36,
    ox: 2,
    oy: 4,
    sx: 0.875,
    sy: 0.875,
  },
  'iso-pixelart': {
    dir: 'iso',
    shape: 'diamond',
    width: 64,
    height: 32,
    ox: 12,
    oy: 1,
    sx: 1.25,
    sy: 0.75,
  },
};

// Whether the pixel `x`, `y` of `frame`'s tile (its centre) is inside the tile's shape: a pointy-topped hexagon's
//  corners are at its top and bottom middles and a quarter of its height in from them at its sides; a diamond's at its
//  sides' middles.
const inside = ({ shape, width, height }, x, y) => {
  if (x < 0 || y < 0 || x >= width || y >= height) {
    return false;
  }

  const cx = x + 0.5,
    cy = y + 0.5;

  if (shape === 'hexagon') {
    const side = height / 4,
      across = Math.abs(cx - width / 2) / (width / 2);

    return cy >= side * across && cy <= height - side * across;
  }

  if (shape === 'diamond') {
    return (
      Math.abs(cx - width / 2) / (width / 2) +
        Math.abs(cy - height / 2) / (height / 2) <=
      1
    );
  }

  return true;
};

module.exports = { frames, inside };
