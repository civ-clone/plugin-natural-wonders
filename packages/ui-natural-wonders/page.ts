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
import civ1GreatBarrierReef from './art/civ1/greatbarrierreef.png';
import civ1Kilimanjaro from './art/civ1/kilimanjaro.png';
import civ1Krakatoa from './art/civ1/krakatoa.png';
import civ1MountFuji from './art/civ1/mountfuji.png';
import civ1MountKailash from './art/civ1/mountkailash.png';
import civ1MountSinai from './art/civ1/mountsinai.png';
import civ1OldFaithful from './art/civ1/oldfaithful.png';
import civ1SriPada from './art/civ1/sripada.png';
import civ1Uluru from './art/civ1/uluru.png';
import civ2GreatBarrierReef from './art/civ2/greatbarrierreef.png';
import civ2Kilimanjaro from './art/civ2/kilimanjaro.png';
import civ2Krakatoa from './art/civ2/krakatoa.png';
import civ2MountFuji from './art/civ2/mountfuji.png';
import civ2MountKailash from './art/civ2/mountkailash.png';
import civ2MountSinai from './art/civ2/mountsinai.png';
import civ2OldFaithful from './art/civ2/oldfaithful.png';
import civ2SriPada from './art/civ2/sripada.png';
import civ2Uluru from './art/civ2/uluru.png';
import civ3GreatBarrierReef from './art/civ3/greatbarrierreef.png';
import civ3Kilimanjaro from './art/civ3/kilimanjaro.png';
import civ3Krakatoa from './art/civ3/krakatoa.png';
import civ3MountFuji from './art/civ3/mountfuji.png';
import civ3MountKailash from './art/civ3/mountkailash.png';
import civ3MountSinai from './art/civ3/mountsinai.png';
import civ3OldFaithful from './art/civ3/oldfaithful.png';
import civ3SriPada from './art/civ3/sripada.png';
import civ3Uluru from './art/civ3/uluru.png';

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

// Each pack's pictures of the wonders, by the pack's id and the wonder's class's name in lower case. The pixel-art packs' are drawn by
//  `tools/drawWonders.js` in the pack's own tile (`tools/frames.js`): the square pack's 32 by 32, the hexagonal pack's
//  32 by 36 and the isometric pack's 64 by 32. Those for Civilization's and Civilization II's imported sets are drawn to
//  lie among the player's own, by `tools/drawCiv1.js`, 16 by 16, and `tools/drawCiv2.js`, 64 by 32, and 128 by 64 for
//  Civilization III's.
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
  civ1: {
    greatbarrierreef: civ1GreatBarrierReef,
    kilimanjaro: civ1Kilimanjaro,
    krakatoa: civ1Krakatoa,
    mountfuji: civ1MountFuji,
    mountkailash: civ1MountKailash,
    mountsinai: civ1MountSinai,
    oldfaithful: civ1OldFaithful,
    sripada: civ1SriPada,
    uluru: civ1Uluru,
  },
  civ2: {
    greatbarrierreef: civ2GreatBarrierReef,
    kilimanjaro: civ2Kilimanjaro,
    krakatoa: civ2Krakatoa,
    mountfuji: civ2MountFuji,
    mountkailash: civ2MountKailash,
    mountsinai: civ2MountSinai,
    oldfaithful: civ2OldFaithful,
    sripada: civ2SriPada,
    uluru: civ2Uluru,
  },
  civ3: {
    greatbarrierreef: civ3GreatBarrierReef,
    kilimanjaro: civ3Kilimanjaro,
    krakatoa: civ3Krakatoa,
    mountfuji: civ3MountFuji,
    mountkailash: civ3MountKailash,
    mountsinai: civ3MountSinai,
    oldfaithful: civ3OldFaithful,
    sripada: civ3SriPada,
    uluru: civ3Uluru,
  },
};

/**
 * Natural wonders' page part, started in a game that has them:
 *  - on the 3D map, each is drawn filling its tile, as a peak, a volcano, a rock, a geyser or a reef, or as the
 *    realistic set's model of it;
 *  - on each pack's 2D map, the pixel-art packs', square, hexagonal and isometric, and Civilization's,
 *    Civilization II's and Civilization III's imported sets', each has its own picture.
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
        // Drawn over the tile's terrain as the pack's specials are, by the same names (the packs' `special` family):
        //  `terrain/<special>`, or `resources/<special>` for Civilization III's.
        sprites: Object.fromEntries(
          Object.entries(images).map(([name, image]) => [
            pack === 'civ3' ? `resources/${name}` : `terrain/${name}`,
            image,
          ])
        ),
      }
    )
  );
};
