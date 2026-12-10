#!/usr/bin/env node
// Writes each Earth map a game can be played on, as the engine makes it, to <directory>/<key>.json, for
//  `earthSquares.py` to choose the wonders' squares on: each square's terrain and features, and every start square.
//
//   node tools/earthMaps.js <web-renderer checkout> <plugin-religion checkout> <directory>

const fs = require('fs');
const path = require('path');

const [, , webRenderer, religion, out] = process.argv;

process.argv = [process.argv[0], process.argv[1], webRenderer, religion];

const { play } = require('../integration/run');

const hexSizes = ['56x36', '66x42', '80x52', '104x64', '128x80'],
  maps = [
    ...['80x50', '104x65', '128x80'].map((size) => ({
      set: 'civ1',
      earth: 'earth',
      topology: 'square',
      size,
    })),
    ...['earth', 'earth-civ5'].flatMap((earth) =>
      hexSizes.map((size) => ({
        set: 'civ1',
        earth,
        topology: 'hex-odd-r',
        size,
      }))
    ),
    ...['40x50', '50x80', '75x120'].map((size) => ({
      set: 'civ2',
      earth: 'earth',
      topology: 'staggered-iso',
      size,
    })),
  ];

fs.mkdirSync(out, { recursive: true });

maps.forEach(({ set, earth, topology, size }) => {
  const [width, height] = size.split('x'),
    file = path.join(
      path.resolve(out),
      `${topology === 'square' ? '' : `${topology}-${earth}-`}${size}.json`
    );

  const report = play('map', file, {
    NW_SET: set,
    NW_EARTH: earth,
    NW_TOPOLOGY: topology,
    NW_WIDTH: width,
    NW_HEIGHT: height,
    NW_SEED: '1',
    // No add-ons: the map as it is before any wonder is put on it.
    NW_ADDONS: '',
  });

  process.stdout.write(
    `${path.basename(file)}: ${JSON.stringify(report.wonders)}\n`
  );
});
