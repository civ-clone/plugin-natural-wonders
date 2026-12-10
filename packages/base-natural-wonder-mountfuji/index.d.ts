import { WonderYields } from '@civ-clone/core-natural-wonder/register';
import Game from '@civ-clone/core-game/Game';
import MountFuji from './MountFuji';
import NaturalWonderCandidate from '@civ-clone/core-natural-wonder/Candidate';
export { MountFuji };
/** Where Mount Fuji may stand: a peak in Japan. */
export declare const candidate: NaturalWonderCandidate;
/**
 * What its square gives a city working it, on top of its terrain's. Civilization V's (Brave New World): 2 gold, 3 culture, 3 faith.
 *  Its gold is trade here. Culture has no place in these rules. Its faith is given with Religion (`natural-wonders-religion`).
 */
export declare const yields: WonderYields;
/** Mount Fuji in `game`: a candidate for its world, and what its square gives. */
export declare const register: (game: Game) => void;
export default register;
