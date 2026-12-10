import {
  WonderYields,
  registerNaturalWonder,
} from '@civ-clone/core-natural-wonder/register';
import Ocean from '@civ-clone/base-terrain-ocean/Ocean';
import Trade from '@civ-clone/base-terrain-yield-trade/Trade';
import Game from '@civ-clone/core-game/Game';
import Krakatoa from './Krakatoa';
import NaturalWonderCandidate from '@civ-clone/core-natural-wonder/Candidate';
import earth from './earth';

export { Krakatoa };

/** Where Krakatoa may stand: a volcanic island between Java and Sumatra. */
export const candidate: NaturalWonderCandidate = {
  Wonder: Krakatoa,
  sitsOn: [Ocean],
  coast: true,
  earth,
};

/**
 * What its square gives a city working it, on top of its terrain's. Civilization V's (Brave New World): 5 science.
 *  Its science is trade here. It stands on the sea, as Civilization V's does.
 */
export const yields: WonderYields = [[Trade, 5]];

/** Krakatoa in `game`: a candidate for its world, and what its square gives. */
export const register = (game: Game): void =>
  registerNaturalWonder(
    game,
    'base-natural-wonder-krakatoa',
    candidate,
    yields
  );

export default register;
