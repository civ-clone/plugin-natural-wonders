/// <reference path="./images.d.ts" />
import { GameScope } from '@civ-clone/ui-platform/lib/registry';
import greatBarrierReef from './art/greatbarrierreef.png';
import kilimanjaro from './art/kilimanjaro.png';
import krakatoa from './art/krakatoa.png';
import mountFuji from './art/mountfuji.png';
import mountKailash from './art/mountkailash.png';
import mountSinai from './art/mountsinai.png';
import { naturalWonderLooks } from '@civ-clone/ui-map/lib/naturalWonderLooks';
import oldFaithful from './art/oldfaithful.png';
import { pluginArt } from '@civ-clone/ui-assets/lib/pluginArt';
import sriPada from './art/sripada.png';
import uluru from './art/uluru.png';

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

/**
 * Natural wonders' page part, started in a game that has them:
 *  - on the 3D map, each is drawn filling its square, as a peak, a volcano, a rock, a geyser or a reef, or as the
 *    realistic set's model of it;
 *  - on the square pixel-art pack's 2D map, each has its own picture, drawn by `tools/drawWonders.js`. Other packs draw
 *    nothing for them, and the square's terrain shows as it is.
 * Everything is registered through `scope`, so it goes when the game is left.
 */
export default (scope: GameScope): void => {
  looks.forEach(([name, look]) =>
    scope.register(naturalWonderLooks, name, look)
  );
  scope.register(pluginArt, 'natural-wonders', {
    packs: ['civ1-pixelart'],
    // Drawn over the square's terrain as the pack's specials are, by the same names (`terrain/<special>`).
    sprites: {
      'terrain/mountfuji': mountFuji,
      'terrain/kilimanjaro': kilimanjaro,
      'terrain/mountsinai': mountSinai,
      'terrain/mountkailash': mountKailash,
      'terrain/sripada': sriPada,
      'terrain/krakatoa': krakatoa,
      'terrain/uluru': uluru,
      'terrain/oldfaithful': oldFaithful,
      'terrain/greatbarrierreef': greatBarrierReef,
    },
  });
};
