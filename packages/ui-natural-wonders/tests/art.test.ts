import * as fs from 'fs';
import * as path from 'path';
import * as zlib from 'zlib';
import { GreatBarrierReef } from '../../base-natural-wonder-greatbarrierreef/GreatBarrierReef';
import { Kilimanjaro } from '../../base-natural-wonder-kilimanjaro/Kilimanjaro';
import { Krakatoa } from '../../base-natural-wonder-krakatoa/Krakatoa';
import { MountFuji } from '../../base-natural-wonder-mountfuji/MountFuji';
import {
  MountKailash,
  MountSinai,
  SriPada,
} from '../../natural-wonders-religion/Wonders';
import { OldFaithful } from '../../base-natural-wonder-oldfaithful/OldFaithful';
import { Uluru } from '../../base-natural-wonder-uluru/Uluru';
import { expect } from 'chai';

type Frame = { dir: string; shape: string; width: number; height: number };

const { frames, inside } = require('../tools/frames') as {
  frames: { [pack: string]: Frame };
  inside: (frame: Frame, x: number, y: number) => boolean;
};

const root = path.join(__dirname, '..'),
  wonders = [
    MountFuji,
    Kilimanjaro,
    MountSinai,
    MountKailash,
    SriPada,
    Krakatoa,
    Uluru,
    OldFaithful,
    GreatBarrierReef,
  ].map(({ name }) => name.toLowerCase()),
  page = fs.readFileSync(path.join(root, 'page.ts'), 'utf8');

type Descriptor = {
  id: string;
  grid: string;
  tile: { width: number; height: number };
  families: { special?: { sprite: string } };
};

// The pixel-art packs as the renderer has them: each pack's descriptor in civ1-tileset-pixelart, which the renderer
//  registers by the descriptor's id. A pack id misspelt in both `tools/frames.js` and `page.ts` isn't one of these.
const pixelArt = path.dirname(
    require.resolve('@civ-clone/civ1-tileset-pixelart/package.json')
  ),
  descriptors: Descriptor[] = fs
    .readdirSync(pixelArt)
    .filter((entry) =>
      fs.existsSync(path.join(pixelArt, entry, 'tileset.json'))
    )
    .map((entry) =>
      JSON.parse(
        fs.readFileSync(path.join(pixelArt, entry, 'tileset.json'), 'utf8')
      )
    ),
  // The grids each frame's shape is drawn for.
  gridsOf: { [shape: string]: (grid: string) => boolean } = {
    square: (grid) => grid === 'square',
    hexagon: (grid) => grid.startsWith('hex-'),
    diamond: (grid) => grid === 'staggered-iso',
  };

// A PNG's width and height, from its header.
const sizeOf = (file: string): [number, number] => {
  const png = fs.readFileSync(file);

  return [png.readUInt32BE(16), png.readUInt32BE(20)];
};

// Whether each pixel of a PNG written by `tools/writeSprite.js` (RGBA, each row unfiltered) is drawn, by row.
const drawnIn = (file: string): boolean[][] => {
  const png = fs.readFileSync(file),
    [width, height] = sizeOf(file),
    data: Buffer[] = [];

  for (let at = 8; at < png.length; ) {
    const length = png.readUInt32BE(at);

    if (png.toString('ascii', at + 4, at + 8) === 'IDAT') {
      data.push(png.subarray(at + 8, at + 8 + length));
    }

    at += 12 + length;
  }

  const raw = zlib.inflateSync(Buffer.concat(data));

  return Array.from({ length: height }, (_, y) =>
    Array.from(
      { length: width },
      (_, x) => raw[y * (width * 4 + 1) + 1 + x * 4 + 3] > 0
    )
  );
};

describe('the wonders’ map art', (): void => {
  it('is drawn for every pixel-art pack, by the ids the packs have', (): void => {
    expect(descriptors.length).to.be.greaterThan(0);
    expect(Object.keys(frames).sort()).to.deep.equal(
      descriptors.map(({ id }) => id).sort()
    );
  });

  Object.entries(frames).forEach(([pack, { dir, width, height }]) => {
    it(`draws for ${pack} in its tile, of its grid, by the names its specials are drawn by`, (): void => {
      const descriptor = descriptors.find(({ id }) => id === pack);

      expect(descriptor, pack).to.not.equal(undefined);
      expect(descriptor!.tile).to.deep.equal({ width, height });
      expect(
        gridsOf[frames[pack].shape](descriptor!.grid),
        descriptor!.grid
      ).to.equal(true);

      // `page.ts` names each sprite as the pack names a special's: `terrain/<special>`.
      const sprite = descriptor!.families.special?.sprite;

      expect(sprite).to.be.a('string');
      expect(page).to.contain(`\`${sprite!.replace('{special}', '${name}')}\``);
    });

    it(`has a picture of each wonder for ${pack}, ${width} by ${height}`, (): void => {
      wonders.forEach((wonder) => {
        const file = path.join(root, 'art', dir, `${wonder}.png`);

        expect(fs.existsSync(file), file).to.equal(true);
        expect(sizeOf(file), file).to.deep.equal([width, height]);
      });
    });

    it(`draws nothing outside ${pack}'s tile, so no wonder paints over a neighbouring square`, (): void => {
      const frame = frames[pack];

      wonders.forEach((wonder) => {
        const outside: [number, number][] = [];

        drawnIn(path.join(root, 'art', frame.dir, `${wonder}.png`)).forEach(
          (row, y) =>
            row.forEach((drawn, x) => {
              if (drawn && !inside(frame, x, y)) {
                outside.push([x, y]);
              }
            })
        );

        expect(outside, wonder).to.deep.equal([]);
      });
    });

    it(`gives ${pack} each wonder's picture, by the name its specials are drawn by`, (): void => {
      // The pack's pictures, as page.ts lists them, and where it imports each from.
      const listed = page.match(new RegExp(`'${pack}': \\{([^}]*)\\}`))?.[1],
        images = Object.fromEntries(
          [...(listed ?? '').matchAll(/(\w+): (\w+),/g)].map(
            ([, name, image]) => [name, image]
          )
        );

      expect(Object.keys(images).sort()).to.deep.equal([...wonders].sort());

      Object.entries(images).forEach(([wonder, image]) =>
        expect(page).to.contain(
          `import ${image} from './art/${
            dir === '' ? '' : `${dir}/`
          }${wonder}.png';`
        )
      );
    });
  });

  // The imported sets, whose descriptors are the renderer's: their tiles, and the names of their specials.
  (
    [
      ['civ1', 'square', 16, 16],
      ['civ2', 'diamond', 64, 32],
      ['civ3', 'diamond', 128, 64],
    ] as const
  ).forEach(([set, shape, width, height]) =>
    it(`has a picture of each wonder for ${set}'s imported set, in its tile and nowhere outside it`, (): void => {
      const listed = page.match(new RegExp(`\\b${set}: \\{([^}]*)\\}`))?.[1],
        images = Object.fromEntries(
          [...(listed ?? '').matchAll(/(\w+): (\w+),/g)].map(
            ([, name, image]) => [name, image]
          )
        );

      expect(Object.keys(images).sort()).to.deep.equal([...wonders].sort());

      wonders.forEach((wonder) => {
        const file = path.join(root, 'art', set, `${wonder}.png`),
          places = drawnIn(file).flatMap((row, y) =>
            row.flatMap((drawn, x): [number, number][] =>
              drawn ? [[x, y]] : []
            )
          );

        expect(sizeOf(file), file).to.deep.equal([width, height]);
        expect(places, wonder).to.not.deep.equal([]);
        expect(
          places.filter(
            ([x, y]) => !inside({ dir: set, shape, width, height }, x, y)
          ),
          wonder
        ).to.deep.equal([]);
        expect(page).to.contain(
          `import ${images[wonder]} from './art/${set}/${wonder}.png';`
        );
      });
    })
  );

  it('names each of Civilization III’s as its set names a resource', (): void => {
    expect(page).to.contain(
      "pack === 'civ3' ? `resources/${name}` : `terrain/${name}`"
    );
  });

  it('draws Civilization’s Krakatoa with the sea round it, not a tile of land', (): void => {
    const drawn = drawnIn(path.join(root, 'art', 'civ1', 'krakatoa.png'));

    expect([
      drawn[0][0],
      drawn[2][1],
      drawn[5][2],
      drawn[5][13],
      drawn[8][1],
    ]).to.deep.equal([false, false, false, false, false]);
  });
});
