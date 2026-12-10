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
  Object.entries(frames).forEach(([pack, { dir, width, height }]) => {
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
});
