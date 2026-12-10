import {
  WonderYields,
  registerNaturalWonder,
} from '@civ-clone/core-natural-wonder/register';
import Mountains from '@civ-clone/base-terrain-mountains/Mountains';
import Hills from '@civ-clone/base-terrain-hills/Hills';
import Trade from '@civ-clone/base-terrain-yield-trade/Trade';
import Game from '@civ-clone/core-game/Game';
import MountFuji from './MountFuji';
import NaturalWonderCandidate from '@civ-clone/core-natural-wonder/Candidate';

export { MountFuji };

/** Where Mount Fuji may stand: a peak in Japan. */
export const candidate: NaturalWonderCandidate = {
  Wonder: MountFuji,
  sitsOn: [Mountains, Hills],
  becomes: Mountains,
  at: { latitude: 35.3606, longitude: 138.7274 },
};

/**
 * What its square gives a city working it, on top of its terrain's. Civilization V's (Brave New World): 2 gold, 3 culture, 3 faith.
 *  Its gold is trade here. Culture has no place in these rules. Its faith is given with Religion (`natural-wonders-religion`).
 */
export const yields: WonderYields = [[Trade, 2]];

/** Mount Fuji in `game`: a candidate for its world, and what its square gives. */
export const register = (game: Game): void =>
  registerNaturalWonder(
    game,
    'base-natural-wonder-mountfuji',
    candidate,
    yields
  );

export default register;
