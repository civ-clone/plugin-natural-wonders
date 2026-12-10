import {
  WonderYields,
  registerNaturalWonder,
} from '@civ-clone/core-natural-wonder/register';
import Mountains from '@civ-clone/base-terrain-mountains/Mountains';
import Hills from '@civ-clone/base-terrain-hills/Hills';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import Plains from '@civ-clone/base-terrain-plains/Plains';
import Food from '@civ-clone/base-terrain-yield-food/Food';
import Game from '@civ-clone/core-game/Game';
import Kilimanjaro from './Kilimanjaro';
import NaturalWonderCandidate from '@civ-clone/core-natural-wonder/Candidate';

export { Kilimanjaro };

/** Where Mount Kilimanjaro may stand: a mountain in Tanzania. */
export const candidate: NaturalWonderCandidate = {
  Wonder: Kilimanjaro,
  sitsOn: [Mountains, Hills, Grassland, Plains],
  becomes: Mountains,
  at: { latitude: -3.0674, longitude: 37.3556 },
};

/**
 * What its square gives a city working it, on top of its terrain's. Civilization V's (Brave New World): 3 food, 2 culture; units next to it learn to climb.
 *  Culture has no place in these rules, and its promotion for units is left out.
 */
export const yields: WonderYields = [[Food, 3]];

/** Mount Kilimanjaro in `game`: a candidate for its world, and what its square gives. */
export const register = (game: Game): void =>
  registerNaturalWonder(
    game,
    'base-natural-wonder-kilimanjaro',
    candidate,
    yields
  );

export default register;
