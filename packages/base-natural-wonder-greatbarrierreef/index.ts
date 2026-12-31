import {
  WonderYields,
  registerNaturalWonder,
} from '@civ-clone/core-natural-wonder/register';
import Food from '@civ-clone/base-terrain-yield-food/Food';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import Trade from '@civ-clone/base-terrain-yield-trade/Trade';
import Game from '@civ-clone/core-game/Game';
import GreatBarrierReef from './GreatBarrierReef';
import NaturalWonderCandidate from '@civ-clone/core-natural-wonder/Candidate';
import { Water } from '@civ-clone/core-terrain/Types';

export { GreatBarrierReef };

/** Where the Great Barrier Reef may stand: a reef off Queensland. */
export const candidate: NaturalWonderCandidate = {
  Wonder: GreatBarrierReef,
  // Whatever the rules call the sea beside the land.
  sitsOn: [Water],
  coast: true,
  at: { latitude: -18.2871, longitude: 147.6992 },
};

/**
 * What its square gives a city working it, on top of its terrain's. Civilization V's (Brave New World): 2 food, 1 production, 1 gold, 2 science.
 *  Its gold and its science are both trade here, as trade is what pays for both.
 */
export const yields: WonderYields = [
  [Food, 2],
  [Production, 1],
  [Trade, 3],
];

/** The Great Barrier Reef in `game`: a candidate for its world, and what its square gives. */
export const register = (game: Game): void =>
  registerNaturalWonder(
    game,
    'base-natural-wonder-greatbarrierreef',
    candidate,
    yields
  );

export default register;
