import {
  WonderYields,
  registerNaturalWonder,
} from '@civ-clone/core-natural-wonder/register';
import Desert from '@civ-clone/base-terrain-desert/Desert';
import Plains from '@civ-clone/base-terrain-plains/Plains';
import Food from '@civ-clone/base-terrain-yield-food/Food';
import Game from '@civ-clone/core-game/Game';
import Uluru from './Uluru';
import NaturalWonderCandidate from '@civ-clone/core-natural-wonder/Candidate';

export { Uluru };

/** Where Uluru may stand: a sandstone monolith in central Australia. */
export const candidate: NaturalWonderCandidate = {
  Wonder: Uluru,
  sitsOn: [Desert, Plains],
  at: { latitude: -25.3444, longitude: 131.0369 },
};

/**
 * What its square gives a city working it, on top of its terrain's. Civilization V's (Brave New World): 2 food, 6 faith.
 *  Its faith is given with Religion (`natural-wonders-religion`).
 */
export const yields: WonderYields = [[Food, 2]];

/** Uluru in `game`: a candidate for its world, and what its square gives. */
export const register = (game: Game): void =>
  registerNaturalWonder(game, 'base-natural-wonder-uluru', candidate, yields);

export default register;
