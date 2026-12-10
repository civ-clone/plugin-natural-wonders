import { WonderYields } from '@civ-clone/core-natural-wonder/register';
import Game from '@civ-clone/core-game/Game';
import Krakatoa from './Krakatoa';
import NaturalWonderCandidate from '@civ-clone/core-natural-wonder/Candidate';
export { Krakatoa };
/** Where Krakatoa may stand: a volcanic island between Java and Sumatra. */
export declare const candidate: NaturalWonderCandidate;
/**
 * What its square gives a city working it, on top of its terrain's. Civilization V's (Brave New World): 5 science.
 *  Its science is trade here. It stands on the sea, as Civilization V's does.
 */
export declare const yields: WonderYields;
/** Krakatoa in `game`: a candidate for its world, and what its square gives. */
export declare const register: (game: Game) => void;
export default register;
