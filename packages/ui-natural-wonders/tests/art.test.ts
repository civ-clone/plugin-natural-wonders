import * as fs from 'fs';
import * as path from 'path';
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

const { frames } = require('../tools/frames') as {
  frames: {
    [pack: string]: { dir: string; width: number; height: number };
  };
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

describe('the wonders’ map art', (): void => {
  Object.entries(frames).forEach(([pack, { dir, width, height }]) => {
    it(`has a picture of each wonder for ${pack}, ${width} by ${height}`, (): void => {
      wonders.forEach((wonder) => {
        const file = path.join(root, 'art', dir, `${wonder}.png`);

        expect(fs.existsSync(file), file).to.equal(true);
        expect(sizeOf(file), file).to.deep.equal([width, height]);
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
