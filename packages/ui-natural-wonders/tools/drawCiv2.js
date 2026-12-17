// Draws this package's sprites for Civilization II's imported set, as its own are drawn: a tile 64 by 32,
//  shaded with the grain its art has (`shading.js`). Original art, drawn here in code, MIT licensed with the package;
//  nothing is taken from the game's. Run it with node from anywhere; it writes `art/civ2`.
const fs = require('fs'),
  path = require('path');
const { Art, hash, smooth, fbm } = require('./shading');
const out = path.join(__dirname, '..', 'art', 'civ2');
fs.mkdirSync(out, { recursive: true });
const f = (n) => path.join(out, n + '.png');
// Mountains: a height over the tile's ground, drawn back to front, lit from the left.
const ridge = (x, y, s) => 1 - Math.abs(fbm(x, y, s) * 2 - 1);
const relief = (
  name,
  { height: raw, colour, rough = 3, post, keep = 2.6, cut = 0.11 }
) => {
  const height = (x, y, e) => {
    const h = raw(x, y, e);
    return h <= 0
      ? 0
      : Math.max(
          0,
          h + (ridge(x / 5.5, y / 4, 77) - 0.72) * rough * Math.min(1, h / 5)
        ) *
          Math.min(
            1,
            Math.max(0, e - cut - fbm(x / 3.2, y / 2.2, 99) * cut * 2.2) *
              keep *
              1.5
          );
  };
  const a = new Art(64, 32),
    S = 4; // samples a pixel
  const edge = (x, y) => 1 - (Math.abs(x - 32) / 32 + Math.abs(y - 16) / 16);
  for (let j = 0; j < 32 * S; j++)
    for (let i = 0; i < 64 * S; i++) {
      const x = i / S,
        y = j / S,
        e = edge(x, y);
      if (e < 0) continue;
      const h = height(x, y, e);
      if (h <= 0.55 + hash(Math.floor(x), Math.floor(y), 12) * 0.9) continue;
      const d = 0.7,
        dx =
          (height(x + d, y, edge(x + d, y)) -
            height(x - d, y, edge(x - d, y))) /
          (2 * d),
        dy =
          (height(x, y + d, edge(x, y + d)) -
            height(x, y - d, edge(x, y - d))) /
          (2 * d);
      const n = 1 / Math.hypot(dx, dy * 0.8, 1),
        lit = Math.max(
          0.12,
          (dx * 0.8 + dy * 0.12 + 0.62) * n +
            0.04 +
            (smooth(x / 1.5, y / 1.1, 88) - 0.5) * 0.34 +
            (ridge((x + y) / 6, (x - y) / 9, 78) - 0.7) * 0.5
        ); // from the left, and a little from the front
      const sy = Math.floor(y - h),
        sx = Math.floor(x);
      for (let yy = Math.max(0, sy); yy <= Math.floor(y); yy++) {
        if (yy === sy) {
          const [r, t] = colour(x, y, h, lit, e);
          a.px(sx, yy, a.tone(r, t, sx, yy, 0.1));
        } else if (yy > sy && yy <= sy + 1 && !a.g[yy]?.[sx]) {
          const [r, t] = colour(x, y, h, lit, e);
          a.px(sx, yy, a.tone(r, t * 0.9, sx, yy, 0.1));
        }
      }
    }
  post?.(a);
  a.diamond();
  a.save(f(name));
};
const cone = (x, y, cx, cy, rx, ry, top, pow) => {
  const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
  return d >= 1 ? 0 : top * Math.pow(1 - d, pow);
};
const L = (lit) => Math.min(1, lit * 0.95);
relief('mountfuji', {
  rough: 2.2,
  height: (x, y, e) =>
    Math.max(
      0,
      cone(x, y, 32, 17.5, 29, 15, 20, 1.25) +
        (fbm(x / 3, y / 2, 1) - 0.5) * 1.1
    ),
  colour: (x, y, h, lit) => {
    const line = 10.5 + (smooth(x / 1.7, 0, 4) - 0.5) * 7;
    return h > line
      ? ['snow', 0.25 + L(lit)]
      : h > 3.2 + smooth(x / 3, y, 2) * 2
      ? ['bluerock', L(lit)]
      : ['green', 0.1 + L(lit) * 0.9];
  },
});
relief('mountkailash', {
  height: (x, y, e) => {
    const d = Math.max(
      Math.abs(x - 32) / 27 + (Math.abs(y - 18) / 16) * 0.5,
      Math.abs(y - 18) / 14
    );
    return d >= 1
      ? 0
      : Math.max(
          0,
          20 * Math.pow(1 - d, 0.85) + (fbm(x / 2.5, y / 2, 5) - 0.5) * 3
        );
  },
  colour: (x, y, h, lit) => {
    const band = Math.sin(h * 1.5 + x * 0.05) * 0.5 + 0.5;
    return h > 8 && (band > 0.35 || h > 16)
      ? ['snow', 0.2 + L(lit)]
      : h > 3
      ? ['steel', 0.1 + L(lit) * 0.65]
      : ['rock', 0.15 + L(lit) * 0.8];
  },
});
relief('krakatoa', {
  height: (x, y, e) => {
    const c = cone(x, y, 32, 19, 28, 14, 19, 1.1);
    return Math.max(
      0,
      Math.min(c, c > 14.5 ? 14.5 - (c - 14.5) * 0.9 : 99) +
        (fbm(x / 2.5, y / 2, 9) - 0.5) * 2
    );
  },
  colour: (x, y, h, lit) => {
    const r = Math.hypot((x - 32) / 25, (y - 20) / 10);
    const flow =
      (Math.abs(x - 32 - (y - 19) * 0.9 - Math.sin(y * 1.1) * 1.6) < 1.0 &&
        y > 19) ||
      (Math.abs(x - 30 + (y - 20) * 1.5 - Math.sin(y) * 1.2) < 0.9 && y > 20.5);
    return r < 0.14
      ? ['gold', 0.7]
      : flow && h > 2
      ? ['ochre', 0.95 - (14 - h) * 0.03]
      : h < 1.8
      ? ['olive', 0.2 + L(lit) * 0.6]
      : ['lava', 0.05 + L(lit)];
  },
  post: (a) => {
    // its smoke
    for (let y = 0; y < 9; y++)
      for (let x = 20; x < 44; x++) {
        const cx = 32 - (8 - y) * 0.8 + Math.sin(y) * 1.2,
          w = 2 + (8 - y) * 0.75;
        if (Math.abs(x - cx) < w * (0.7 + smooth(x / 2, y / 2, 3) * 0.6))
          a.px(
            x,
            y,
            a.tone(
              'grey',
              0.5 -
                ((x - cx) / w) * 0.28 +
                (smooth(x / 2, y / 2, 6) - 0.5) * 0.5,
              x,
              y,
              0.06
            )
          );
      }
    a.px(31, 9, '#ffff00')
      .px(32, 9, '#ef9f07')
      .px(33, 9, '#e3530f')
      .px(32, 8, '#e76b0b')
      .px(30, 9, '#e3530f');
  },
});
relief('sripada', {
  height: (x, y, e) =>
    Math.max(
      0,
      cone(x, y, 33, 19, 19, 13, 19, 0.95) +
        cone(x, y, 20, 21, 14, 7, 8, 1) +
        cone(x, y, 45, 21, 13, 7, 7, 1) +
        (fbm(x / 2.3, y / 1.8, 15) - 0.5) * 2.6
    ),
  colour: (x, y, h, lit) => {
    const path = Math.abs(x - 33 - Math.sin(h * 0.75) * 2.2) < 0.55 && y > 19;
    return path && h > 2
      ? ['cream', 0.62 + (Math.floor(h * 1.5) % 2) * 0.3]
      : h > 13 && fbm(x / 2, y, 4) > 0.5
      ? ['rock', 0.2 + L(lit) * 0.8]
      : ['green', 0.02 + L(lit) * 0.95];
  },
  post: (a) =>
    a.rows(30, 0, { w: '#ffffff', g: '#b7b7b7', o: '#ef9f07', r: '#c70000' }, [
      '...o...',
      '..rrr..',
      '..wwg..',
      '.wwwgg.',
    ]),
});
relief('kilimanjaro', {
  height: (x, y, e) => {
    const c = cone(x, y, 32, 18, 31, 15, 21, 1.05);
    return Math.max(
      0,
      Math.min(13 + c * 0.07, c) + (fbm(x / 3, y / 2, 21) - 0.5) * 1.6
    );
  },
  colour: (x, y, h, lit) => {
    const line = 10.3 + (smooth(x / 1.8, 0, 8) - 0.5) * 5;
    return h > line
      ? ['snow', 0.3 + L(lit)]
      : h > 4
      ? ['sand', 0.02 + L(lit) * 0.85]
      : ['olive', 0.2 + L(lit) * 0.8];
  },
});
relief('mountsinai', {
  height: (x, y, e) =>
    Math.max(
      0,
      cone(x, y, 34, 19, 21, 13, 19, 0.85) *
        (0.8 + 0.4 * smooth(x / 2.2, y / 5, 31)) +
        cone(x, y, 20, 20, 14, 8, 11, 0.8) +
        cone(x, y, 47, 21, 12, 6, 9, 0.8) +
        (fbm(x / 1.8, y / 2.5, 33) - 0.5) * 4
    ),
  colour: (x, y, h, lit) => [
    h < 2 ? 'sand' : 'ochre',
    (h < 2 ? 0.5 : 0.02) +
      L(lit) * (h < 2 ? 0.4 : 0.8) +
      (smooth(x / 1.2, y / 4, 36) - 0.5) * 0.25,
  ],
  post: (a) =>
    a.rows(28, 25, { w: '#fff3cf', g: '#bba787', k: '#2b1b00', d: '#978367' }, [
      '.w.......',
      'wwwwwwwgg',
      'wgwwkwwgd',
      'wwwwkwwgd',
    ]),
});
relief('uluru', {
  rough: 0.8,
  keep: 9,
  cut: 0,
  height: (x, y, e) => {
    const d =
      Math.pow(Math.abs(x - 32) / 23, 2) +
      Math.pow(Math.abs(y - 19.5) / 6.5, 2.2);
    return d >= 1
      ? 0
      : Math.max(
          0,
          11.5 * Math.pow(1 - d, 0.4) * (0.88 + 0.2 * smooth(x / 7, 0, 41))
        );
  },
  colour: (x, y, h, lit) => [
    'ochre',
    0.2 +
      L(lit) * 0.62 +
      (smooth(x / 1.3, y / 9, 43) - 0.5) * 0.5 -
      (x - 32) * 0.006,
  ],
  post: (a) => {
    for (let i = 0; i < 46; i++) {
      const x = 8 + Math.floor(hash(i, 1, 44) * 48),
        y = 24 + Math.floor(hash(i, 2, 44) * 5);
      if (!a.g[y][x])
        a.px(x, y, a.tone(hash(i, 3) > 0.5 ? 'olive' : 'sand', 0.5, x, y, 0.3));
    }
  },
});
{
  // Old Faithful: terraces about a hot pool, and the column of steam.
  const a = new Art(64, 32);
  a.ell(
    32,
    24,
    20,
    6.5,
    'ochre',
    (u, v, x, y) => 0.75 - u * 0.2 + (smooth(x / 2, y, 51) - 0.5) * 0.5,
    0.1
  );
  a.ell(
    32,
    23.5,
    16,
    5,
    'cream',
    (u, v, x, y) => 0.8 - u * 0.35 + (smooth(x / 2, y, 52) - 0.5) * 0.3,
    0.1
  );
  a.ell(
    32,
    23.5,
    9,
    2.8,
    'water',
    (u, v) => 0.95 - Math.hypot(u, v) * 0.2 - u * 0.3,
    0.08
  );
  a.ell(32, 23.2, 5, 1.6, 'water', () => 0.35, 0.15);
  for (let y = 0; y < 24; y++) {
    const w = y < 10 ? 2.6 + (10 - y) * 0.62 : 1.2 + (y - 10) * 0.06,
      cx = 32 + (y < 10 ? (10 - y) * 0.25 : 0);
    for (let x = 14; x < 52; x++) {
      const r =
        Math.abs(x + 0.5 - cx) /
        (w * (0.75 + smooth(x / 1.8, y / 1.8, 53) * 0.6));
      if (r < 1 && !(r > 0.6 && hash(x, y, 54) > 0.55))
        a.px(
          x,
          y,
          a.tone(
            'snow',
            0.98 -
              ((x + 0.5 - cx) / w) * 0.28 -
              smooth(x / 1.6, y / 1.6, 55) * 0.45,
            x,
            y,
            0.07
          )
        );
    }
  }
  a.diamond();
  a.save(f('oldfaithful'));
}
{
  // The Great Barrier Reef: a broken ring of shallows, with coral in it.
  const a = new Art(64, 32),
    C = [
      '#e7537b',
      '#c70000',
      '#ef9f07',
      '#fbe700',
      '#9f47b7',
      '#ebb38f',
      '#ffffff',
    ];
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 64; x++) {
      const u = (x + 0.5 - 32) / 25,
        v = (y + 0.5 - 16) / 11.5,
        r = Math.hypot(u, v) + (fbm(x / 5, y / 3, 61) - 0.5) * 0.55,
        d = Math.abs(r - 0.68);
      if (d < 0.3 && !(d > 0.2 && hash(x, y, 62) > 0.55)) {
        a.px(x, y, a.tone('water', 0.98 - d * 2.3, x, y, 0.1));
        if (d < 0.15) {
          const n = fbm(x / 1.6, y / 1.2, 63);
          if (n > 0.56)
            a.px(
              x,
              y,
              C[Math.floor(smooth(x / 3, y / 2.4, 64) * C.length * 0.999)]
            );
          else if (n < 0.36) a.px(x, y, a.tone('sand', 0.9, x, y, 0.15));
        }
      }
    }
  a.diamond();
  a.save(f('greatbarrierreef'));
}
