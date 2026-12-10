import {
  WonderYields,
  registerNaturalWonder,
} from '@civ-clone/core-natural-wonder/register';
import Plains from '@civ-clone/base-terrain-plains/Plains';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import Tundra from '@civ-clone/base-terrain-tundra/Tundra';
import Hills from '@civ-clone/base-terrain-hills/Hills';
import Forest from '@civ-clone/base-terrain-forest/Forest';
import Trade from '@civ-clone/base-terrain-yield-trade/Trade';
import Game from '@civ-clone/core-game/Game';
import OldFaithful from './OldFaithful';
import NaturalWonderCandidate from '@civ-clone/core-natural-wonder/Candidate';

export { OldFaithful };

/** Where Old Faithful may stand: a geyser in Yellowstone. */
export const candidate: NaturalWonderCandidate = {
  Wonder: OldFaithful,
  sitsOn: [Plains, Grassland, Tundra, Hills, Forest],
  at: { latitude: 44.4605, longitude: -110.8281 },
};

/**
 * What its square gives a city working it, on top of its terrain's. Civilization V's (Brave New World): 2 science, 3 happiness while in your lands.
 *  Its science is trade here. Happiness from a square has no place in these rules.
 */
export const yields: WonderYields = [[Trade, 2]];

/** Old Faithful in `game`: a candidate for its world, and what its square gives. */
export const register = (game: Game): void =>
  registerNaturalWonder(
    game,
    'base-natural-wonder-oldfaithful',
    candidate,
    yields
  );

export default register;
