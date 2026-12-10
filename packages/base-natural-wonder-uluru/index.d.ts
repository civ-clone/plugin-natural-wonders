import { WonderYields } from '@civ-clone/core-natural-wonder/register';
import Game from '@civ-clone/core-game/Game';
import Uluru from './Uluru';
import NaturalWonderCandidate from '@civ-clone/core-natural-wonder/Candidate';
export { Uluru };
/** Where Uluru may stand: a sandstone monolith in central Australia. */
export declare const candidate: NaturalWonderCandidate;
/**
 * What its square gives a city working it, on top of its terrain's. Civilization V's (Brave New World): 2 food, 6 faith.
 *  Its faith is given with Religion (`natural-wonders-religion`).
 */
export declare const yields: WonderYields;
/** Uluru in `game`: a candidate for its world, and what its square gives. */
export declare const register: (game: Game) => void;
export default register;
