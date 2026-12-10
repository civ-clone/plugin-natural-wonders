import { WonderYields } from '@civ-clone/core-natural-wonder/register';
import Game from '@civ-clone/core-game/Game';
import Kilimanjaro from './Kilimanjaro';
import NaturalWonderCandidate from '@civ-clone/core-natural-wonder/Candidate';
export { Kilimanjaro };
/** Where Mount Kilimanjaro may stand: a mountain in Tanzania. */
export declare const candidate: NaturalWonderCandidate;
/**
 * What its square gives a city working it, on top of its terrain's. Civilization V's (Brave New World): 3 food, 2 culture; units next to it learn to climb.
 *  Culture has no place in these rules, and its promotion for units is left out.
 */
export declare const yields: WonderYields;
/** Mount Kilimanjaro in `game`: a candidate for its world, and what its square gives. */
export declare const register: (game: Game) => void;
export default register;
