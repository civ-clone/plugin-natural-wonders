/// <reference path="./images.d.ts" />
import { GameScope } from '@civ-clone/ui-platform/lib/registry';
import { naturalWonderLooks } from '@civ-clone/ui-map/lib/naturalWonderLooks';
import { pluginArt } from '@civ-clone/ui-assets/lib/pluginArt';
import squareGreatBarrierReef from './art/greatbarrierreef.png';
import squareKilimanjaro from './art/kilimanjaro.png';
import squareKrakatoa from './art/krakatoa.png';
import squareMountFuji from './art/mountfuji.png';
import squareMountKailash from './art/mountkailash.png';
import squareMountSinai from './art/mountsinai.png';
import squareOldFaithful from './art/oldfaithful.png';
import squareSriPada from './art/sripada.png';
import squareUluru from './art/uluru.png';
import hexGreatBarrierReef from './art/hex/greatbarrierreef.png';
import hexKilimanjaro from './art/hex/kilimanjaro.png';
import hexKrakatoa from './art/hex/krakatoa.png';
import hexMountFuji from './art/hex/mountfuji.png';
import hexMountKailash from './art/hex/mountkailash.png';
import hexMountSinai from './art/hex/mountsinai.png';
import hexOldFaithful from './art/hex/oldfaithful.png';
import hexSriPada from './art/hex/sripada.png';
import hexUluru from './art/hex/uluru.png';
import isoGreatBarrierReef from './art/iso/greatbarrierreef.png';
import isoKilimanjaro from './art/iso/kilimanjaro.png';
import isoKrakatoa from './art/iso/krakatoa.png';
import isoMountFuji from './art/iso/mountfuji.png';
import isoMountKailash from './art/iso/mountkailash.png';
import isoMountSinai from './art/iso/mountsinai.png';
import isoOldFaithful from './art/iso/oldfaithful.png';
import isoSriPada from './art/iso/sripada.png';
import isoUluru from './art/iso/uluru.png';

// Each wonder's shape on the 3D map, by its class's name: the snow-capped peaks a little larger or smaller than one
//  another, as they stand in the world, and each of the rest its own. Mount Sinai, Mount Kailash and Sri Pada are only
//  in a game with Religion, but a look for a feature no game has does nothing.
const looks = [
  ['MountFuji', { shape: 'peak' }],
  ['Kilimanjaro', { shape: 'peak', scale: 1.2 }],
  ['MountSinai', { shape: 'peak', scale: 0.8 }],
  ['MountKailash', { shape: 'peak', scale: 1.1 }],
  ['SriPada', { shape: 'peak', scale: 0.8 }],
  ['Krakatoa', { shape: 'volcano' }],
  ['Uluru', { shape: 'rock' }],
  ['OldFaithful', { shape: 'geyser' }],
  ['GreatBarrierReef', { shape: 'reef' }],
] as const;

// Each pixel-art pack's pictures of the wonders, by the pack's id and the wonder's class's name in lower case, drawn by
//  `tools/drawWonders.js` in the pack's own tile (`tools/frames.js`): the square pack's 32 by 32, the hexagonal pack's
//  32 by 36 and the isometric pack's 64 by 32.
const art: { [pack: string]: { [name: string]: string } } = {
  'civ1-pixelart': {
    greatbarrierreef: squareGreatBarrierReef,
    kilimanjaro: squareKilimanjaro,
    krakatoa: squareKrakatoa,
    mountfuji: squareMountFuji,
    mountkailash: squareMountKailash,
    mountsinai: squareMountSinai,
    oldfaithful: squareOldFaithful,
    sripada: squareSriPada,
    uluru: squareUluru,
  },
  'hex-pixelart': {
    greatbarrierreef: hexGreatBarrierReef,
    kilimanjaro: hexKilimanjaro,
    krakatoa: hexKrakatoa,
    mountfuji: hexMountFuji,
    mountkailash: hexMountKailash,
    mountsinai: hexMountSinai,
    oldfaithful: hexOldFaithful,
    sripada: hexSriPada,
    uluru: hexUluru,
  },
  'iso-pixelart': {
    greatbarrierreef: isoGreatBarrierReef,
    kilimanjaro: isoKilimanjaro,
    krakatoa: isoKrakatoa,
    mountfuji: isoMountFuji,
    mountkailash: isoMountKailash,
    mountsinai: isoMountSinai,
    oldfaithful: isoOldFaithful,
    sripada: isoSriPada,
    uluru: isoUluru,
  },
};

/**
 * Natural wonders' page part, started in a game that has them:
 *  - on the 3D map, each is drawn filling its square, as a peak, a volcano, a rock, a geyser or a reef, or as the
 *    realistic set's model of it;
 *  - on each of the pixel-art packs' 2D maps, square, hexagonal and isometric, each has its own picture. Civilization's
 *    and Civilization II's imported sets draw nothing for them, and the square's terrain shows as it is.
 * Everything is registered through `scope`, so it goes when the game is left.
 */
export default (scope: GameScope): void => {
  looks.forEach(([name, look]) =>
    scope.register(naturalWonderLooks, name, look)
  );
  Object.entries(art).forEach(([pack, images]) =>
    scope.register(
      pluginArt,
      pack === 'civ1-pixelart' ? 'natural-wonders' : `natural-wonders-${pack}`,
      {
        packs: [pack],
        // Drawn over the square's terrain as the pack's specials are, by the same names (`terrain/<special>`, the
        //  packs' `special` family).
        sprites: Object.fromEntries(
          Object.entries(images).map(([name, image]) => [
            `terrain/${name}`,
            image,
          ])
        ),
      }
    )
  );
};
