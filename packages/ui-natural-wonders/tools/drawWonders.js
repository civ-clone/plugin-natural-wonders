// Draws the natural wonders' map sprites for each of the pixel-art packs, original art made by this script and MIT
//  licensed with the package: `art/<name>.png` for the square pack (32 by 32), `art/hex/<name>.png` for the hexagonal
//  one (32 by 36) and `art/iso/<name>.png` for the isometric one (64 by 32). Each is drawn over its square's terrain, as
//  the packs' specials are, so it's open round its shape and the terrain shows through. Shapes are filled, shaded from
//  the upper left as the packs' are, and outlined.
//
// Each wonder is drawn once, on a 32 by 32 design, and laid into each pack's tile by its frame: the square's as it is;
//  the hexagon's a little smaller, standing on the hexagon's lower sides as the pack's mountains do; and the diamond's
//  wider than tall, standing in its lower half as the isometric pack's mountains do. Outlines are drawn at the pack's
//  own size, so they're one pixel wide in every pack.
//
//   node tools/drawWonders.js
const path = require('path');
const writeSprite = require('./writeSprite');

const { frames, inside } = require('./frames');

// The frame being drawn into.
let frame = frames['civ1-pixelart'];

const palette = {
  '.': null,
  k: [0x1a, 0x14, 0x10], // outline
  w: [0xf4, 0xf8, 0xfc], // snow
  W: [0xb8, 0xc8, 0xe0], // snow in shade
  r: [0x8a, 0x86, 0xa4], // blue-grey rock
  R: [0x5c, 0x58, 0x7a], // blue-grey rock in shade
  b: [0x9a, 0x78, 0x50], // brown slope
  B: [0x6a, 0x50, 0x34], // brown slope in shade
  g: [0x4c, 0x9a, 0x3c], // green
  G: [0x2e, 0x6a, 0x28], // green in shade
  o: [0xdc, 0x6c, 0x30], // red sandstone
  O: [0xa0, 0x42, 0x1c], // red sandstone in shade
  q: [0x70, 0x2c, 0x14], // red sandstone in deep shade
  s: [0xb4, 0x6c, 0x54], // granite
  S: [0x7c, 0x46, 0x36], // granite in shade
  d: [0x4e, 0x48, 0x48], // volcanic rock
  D: [0x2e, 0x2a, 0x2c], // volcanic rock in shade
  l: [0xf8, 0x88, 0x20], // lava
  L: [0xfc, 0xe0, 0x50], // lava, brightest
  m: [0xc4, 0xc0, 0xbc], // smoke
  M: [0x8c, 0x88, 0x84], // smoke in shade
  c: [0x48, 0xc4, 0xe4], // hot pool
  C: [0x20, 0x80, 0xb0], // hot pool, deep
  t: [0xec, 0xe4, 0xcc], // sinter
  T: [0xc0, 0xb4, 0x98], // sinter in shade
  y: [0xe4, 0xa8, 0x40], // mats round a hot pool
  a: [0x68, 0xd8, 0xd4], // shallow water
  A: [0x40, 0xb0, 0xbc], // shallow water, deeper
  p: [0xf0, 0x74, 0x94], // pink coral
  P: [0xb8, 0x40, 0x68], // pink coral in shade
  u: [0xa0, 0x64, 0xcc], // purple coral
  n: [0xf8, 0x9c, 0x40], // orange coral
  e: [0xe0, 0x30, 0x30], // red flag
  h: [0xf0, 0xd0, 0x30], // yellow flag
  i: [0x30, 0x60, 0xe0], // blue flag
  v: [0xf8, 0xb4, 0xcc], // blossom
  V: [0xd4, 0x80, 0xa0], // blossom in shade
  z: [0xe0, 0xcc, 0x90], // sand
  x: [0xfc, 0xfc, 0xf0], // white wall
  X: [0xc8, 0xc4, 0xb4], // white wall in shade
};

const blank = () =>
  Array.from({ length: frame.height }, () => Array(frame.width).fill('.'));

// The design's pixel under the frame's pixel `x`, `y` (its centre), as whole design pixels.
const designOf = (x, y) => [
  (x + 0.5 - frame.ox) / frame.sx,
  (y + 0.5 - frame.oy) / frame.sy,
];

// Colours the frame's pixels covering the design's pixel `x`, `y`, so a line of single pixels stays unbroken when the
//  frame is larger than the design and isn't lost when it's smaller.
const set = (grid, x, y, colour) => {
  if (colour === null) {
    return;
  }

  const left = Math.floor(frame.ox + x * frame.sx),
    top = Math.floor(frame.oy + y * frame.sy),
    right = Math.max(left + 1, Math.round(frame.ox + (x + 1) * frame.sx)),
    bottom = Math.max(top + 1, Math.round(frame.oy + (y + 1) * frame.sy));

  for (let py = top; py < bottom; py++) {
    for (let px = left; px < right; px++) {
      if (px >= 0 && px < frame.width && py >= 0 && py < frame.height) {
        grid[py][px] = colour;
      }
    }
  }
};

// Colours each of the frame's pixels whose centre is `inside` the design's shape `colour(x, y)`, by its design pixel.
const fill = (grid, inside, colour) => {
  for (let y = 0; y < frame.height; y++) {
    for (let x = 0; x < frame.width; x++) {
      const [dx, dy] = designOf(x, y);

      if (inside(dx, dy)) {
        const value = colour(Math.floor(dx), Math.floor(dy));

        if (value !== null) {
          grid[y][x] = value;
        }
      }
    }
  }
};

// Fills the polygon `points` ([x, y] corners, in design pixels), each pixel inside it coloured `colour(x, y)`: inside
//  between a pair of the crossings its row makes with the polygon's edges, edges included.
const polygon = (grid, points, colour) =>
  fill(
    grid,
    (x, y) => {
      const crossings = [];

      points.forEach(([x1, y1], i) => {
        const [x2, y2] = points[(i + 1) % points.length];

        if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
          crossings.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
        }
      });

      crossings.sort((first, second) => first - second);

      for (let i = 0; i + 1 < crossings.length; i += 2) {
        if (x >= crossings[i] && x <= crossings[i + 1]) {
          return true;
        }
      }

      return false;
    },
    colour
  );

// Fills the ellipse about `cx`, `cy` with radii `rx`, `ry`, in design pixels.
const ellipse = (grid, cx, cy, rx, ry, colour) =>
  fill(
    grid,
    (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1,
    colour
  );

// Clears each pixel of `grid` outside the tile's shape, or, `inset`, any within a pixel of its edge too.
const clip = (grid, inset = false) => {
  for (let y = 0; y < frame.height; y++) {
    for (let x = 0; x < frame.width; x++) {
      const kept = inset
        ? [-1, 0, 1].every((dy) =>
            [-1, 0, 1].every((dx) => inside(frame, x + dx, y + dy))
          )
        : inside(frame, x, y);

      if (!kept) {
        grid[y][x] = '.';
      }
    }
  }
};

// Outlines everything drawn: each open pixel beside a drawn one, across or diagonally, becomes the outline, or
//  `soft[colour]` where every drawn pixel beside it is one of `soft`'s colours (smoke and steam take a lighter edge).
//  What's drawn is first kept a pixel inside the tile's shape, so that its outline is inside the shape too.
const outline = (grid, soft = {}) => {
  if (frame.shape !== 'square') {
    clip(grid, true);
  }

  const copy = grid.map((row) => [...row]);

  for (let y = 0; y < frame.height; y++) {
    for (let x = 0; x < frame.width; x++) {
      if (copy[y][x] !== '.') {
        continue;
      }

      const beside = [];

      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const colour = copy[y + dy]?.[x + dx];

          if (colour !== undefined && colour !== '.' && colour !== 'k') {
            beside.push(colour);
          }
        }
      }

      if (beside.length > 0) {
        grid[y][x] = beside.every((colour) => colour in soft)
          ? soft[beside[0]]
          : 'k';
      }
    }
  }
};

// A deterministic wobble, so that snowlines and ridges are ragged the same way every time.
const wobble = (x, y = 0) => ((x * 7 + y * 13) % 5) - 2;

// A mountain's face: lit to the left of the ridge running down from `apex`, shaded to its right.
const lit = (x, y, apexX, apexY, lean = 0.25) =>
  x + 0.5 < apexX + (y - apexY) * lean;

const sprites = {
  // A broad, even cone with a flat crater, its upper half under snow, and cherry blossom at its foot.
  mountfuji: () => {
    const grid = blank();

    polygon(
      grid,
      [
        [1, 28],
        [13, 6],
        [19, 6],
        [31, 28],
      ],
      (x, y) => {
        const shade = !lit(x, y, 15.5, 6);

        if (y < 15 + wobble(x)) {
          return shade ? 'W' : 'w';
        }

        return shade ? 'R' : 'r';
      }
    );
    // The crater's rim.
    [14, 15, 16, 17].forEach((x) => set(grid, x, 6, 'W'));
    ellipse(grid, 4, 26, 3.2, 2.4, (x, y) => (x + y > 31 ? 'V' : 'v'));
    ellipse(grid, 8, 27.5, 2.6, 2, (x, y) => (x + y > 36 ? 'V' : 'v'));
    outline(grid);

    return grid;
  },

  // A wide, flat-topped massif, snow on its summit plateau, and an acacia on the plain before it.
  kilimanjaro: () => {
    const grid = blank();

    polygon(
      grid,
      [
        [0, 28],
        [9, 10],
        [22, 9],
        [32, 28],
      ],
      (x, y) => {
        const shade = !lit(x, y, 16, 9, 0.35);

        if (y < 13 + (wobble(x) > 0 ? 1 : 0)) {
          return shade ? 'W' : 'w';
        }

        if (y > 22) {
          return shade ? 'G' : 'g';
        }

        return shade ? 'B' : 'b';
      }
    );
    // The acacia: a flat crown on a thin trunk.
    ellipse(grid, 25, 20, 4.5, 1.6, (x, y) => (y > 19 ? 'G' : 'g'));
    [21, 22, 23, 24, 25, 26].forEach((y) => set(grid, 25, y, 'B'));
    set(grid, 24, 21, 'B');
    set(grid, 26, 21, 'B');
    outline(grid);

    return grid;
  },

  // A jagged peak of red granite, bare of snow, with a little white chapel on its summit.
  mountsinai: () => {
    const grid = blank();

    polygon(
      grid,
      [
        [1, 28],
        [7, 17],
        [10, 18],
        [15, 8],
        [17, 8],
        [22, 15],
        [25, 13],
        [31, 28],
      ],
      (x, y) => {
        const shade = !lit(x, y, 16, 8, 0.3);

        // Gullies down its faces.
        if (y > 13 + wobble(x) && x % 5 === 2 && y % 5 !== 0) {
          return 'S';
        }

        return shade ? 'S' : 's';
      }
    );
    // The chapel: white walls under a pale roof.
    [
      [15, 6, 'x'],
      [16, 6, 'X'],
      [14, 7, 'x'],
      [15, 7, 'x'],
      [16, 7, 'x'],
      [17, 7, 'X'],
    ].forEach(([x, y, colour]) => set(grid, x, y, colour));
    set(grid, 15, 5, 'X');
    outline(grid);

    return grid;
  },

  // A steep, four-sided pyramid of rock banded with snow, and a line of prayer flags strung to its foot.
  mountkailash: () => {
    const grid = blank();

    polygon(
      grid,
      [
        [2, 28],
        [15, 4],
        [17, 4],
        [30, 28],
      ],
      (x, y) => {
        const shade = !lit(x, y, 16, 4, 0);

        // The bands of snow its ledges hold, and the snow on its crown.
        if (y < 10 || y % 6 === 2 || (y % 6 === 3 && x % 3 !== 0)) {
          return shade ? 'W' : 'w';
        }

        return shade ? 'R' : 'r';
      }
    );
    // The flags, strung from the left edge up towards its foot.
    const colours = ['i', 'w', 'e', 'g', 'h'];

    for (let x = 0; x < 9; x++) {
      const y = 24 - Math.round(x * 0.5);

      set(grid, x, y, 'k');
      set(grid, x, y + 1, colours[x % colours.length]);
    }

    outline(grid);

    return grid;
  },

  // A steep cone in green forest, grey rock near its top, and a white shrine on its summit.
  sripada: () => {
    const grid = blank();

    polygon(
      grid,
      [
        [3, 28],
        [14, 7],
        [18, 7],
        [29, 28],
      ],
      (x, y) => {
        const shade = !lit(x, y, 16, 7, 0.2);

        if (y < 14 + wobble(x)) {
          return shade ? 'R' : 'r';
        }

        // Trees, a rounded crown here and there.
        if ((x + y * 2) % 7 === 0) {
          return 'G';
        }

        return shade ? 'G' : 'g';
      }
    );
    // The shrine: a white roof on white walls.
    [
      [15, 4, 'x'],
      [16, 4, 'x'],
      [14, 5, 'x'],
      [15, 5, 'x'],
      [16, 5, 'x'],
      [17, 5, 'X'],
      [15, 6, 'X'],
      [16, 6, 'X'],
    ].forEach(([x, y, colour]) => set(grid, x, y, colour));
    outline(grid);

    return grid;
  },

  // A dark volcano rising from the sea on a ring of sand, lava at its crater and smoke pouring from it.
  krakatoa: () => {
    const grid = blank();

    // The smoke, drawn first so that the cone stands in front of it.
    ellipse(grid, 18, 9, 4, 3, (x, y) => (x + y > 28 ? 'M' : 'm'));
    ellipse(grid, 22, 5, 4.5, 3, (x, y) => (x + y > 28 ? 'M' : 'm'));
    ellipse(grid, 26, 2.5, 4, 2.5, (x, y) => (x + y > 29 ? 'M' : 'm'));
    ellipse(grid, 16, 29, 14.5, 2.5, () => 'z');
    polygon(
      grid,
      [
        [3, 28],
        [13, 13],
        [19, 13],
        [29, 28],
      ],
      (x, y) => {
        const shade = !lit(x, y, 16, 13, 0.3);

        // Lava running down from the crater.
        if (y < 22 && (x === 15 || (x === 14 && y > 17))) {
          return y < 16 ? 'L' : 'l';
        }

        return shade ? 'D' : 'd';
      }
    );
    [14, 15, 16, 17, 18].forEach((x) => set(grid, x, 13, 'l'));
    [15, 16, 17].forEach((x) => set(grid, x, 12, 'L'));
    outline(grid, { m: 'M', M: 'M' });

    return grid;
  },

  // A long, low monolith of red sandstone, rounded at its ends and furrowed down its flanks.
  uluru: () => {
    const grid = blank();

    polygon(
      grid,
      [
        [1, 27],
        [3, 18],
        [7, 14],
        [14, 12],
        [22, 12],
        [27, 14],
        [30, 19],
        [31, 27],
      ],
      (x, y) => {
        // Furrows running down its sides, and the shadow along its foot.
        if (y > 24) {
          return 'q';
        }

        if (y > 15 && (x * 5) % 9 === 0) {
          return 'O';
        }

        return x > 22 || y > 21 ? 'O' : 'o';
      }
    );
    outline(grid);

    return grid;
  },

  // A mound of pale sinter round a blue pool, with its jet of steaming water standing high above it.
  oldfaithful: () => {
    const grid = blank();

    // The jet: a column of water widening into steam.
    polygon(
      grid,
      [
        [14, 22],
        [13, 8],
        [19, 8],
        [18, 22],
      ],
      (x) => (x > 16 ? 'W' : 'w')
    );
    ellipse(grid, 16, 6, 5.5, 4, (x, y) => (x + y > 23 ? 'W' : 'w'));
    ellipse(grid, 12, 9, 3, 2.5, (x, y) => (x + y > 21 ? 'W' : 'w'));
    ellipse(grid, 21, 10, 3, 2.5, (x, y) => (x + y > 31 ? 'W' : 'w'));
    // The mound, its pool, and the coloured mats round the pool.
    ellipse(grid, 16, 26, 14, 4.5, (x, y) => (y > 27 ? 'T' : 't'));
    ellipse(grid, 16, 25, 7, 2.5, () => 'y');
    ellipse(grid, 16, 25, 5, 1.6, (x) => (x > 16 ? 'C' : 'c'));
    polygon(
      grid,
      [
        [14, 25],
        [14, 22],
        [18, 22],
        [18, 25],
      ],
      (x) => (x > 16 ? 'W' : 'w')
    );
    outline(grid, { w: 'W', W: 'T' });

    return grid;
  },

  // Coral in the shallows: a reef of pink, purple and orange coral in bright, clear water.
  greatbarrierreef: () => {
    const grid = blank();

    ellipse(grid, 16, 16, 15, 11, (x, y) =>
      (x * 3 + y * 5) % 13 === 0 ? 'A' : 'a'
    );
    [
      [9, 11, 3, 2, 'p', 'P'],
      [20, 9, 3.5, 2, 'u', 'P'],
      [14, 17, 4, 2.5, 'n', 'O'],
      [23, 18, 3, 2.5, 'p', 'P'],
      [8, 21, 3, 2, 'u', 'P'],
      [17, 23, 3, 2, 'p', 'P'],
    ].forEach(([cx, cy, rx, ry, light, dark]) =>
      ellipse(grid, cx, cy, rx, ry, (x, y) =>
        y + 0.5 > cy || (x + y) % 3 === 0 ? dark : light
      )
    );
    outline(grid, { a: 'A', A: 'A' });

    return grid;
  },
};

Object.values(frames).forEach((packFrame) => {
  frame = packFrame;

  Object.entries(sprites).forEach(([name, draw]) =>
    writeSprite(
      path.join(__dirname, '..', 'art', frame.dir, `${name}.png`),
      palette,
      (() => {
        const grid = draw();

        clip(grid);

        return grid.map((row) => row.join(''));
      })(),
      frame.width,
      frame.height
    )
  );
});
