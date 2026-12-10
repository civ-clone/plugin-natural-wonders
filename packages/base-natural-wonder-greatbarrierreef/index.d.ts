import { WonderYields } from '@civ-clone/core-natural-wonder/register';
import Game from '@civ-clone/core-game/Game';
import GreatBarrierReef from './GreatBarrierReef';
import NaturalWonderCandidate from '@civ-clone/core-natural-wonder/Candidate';
export { GreatBarrierReef };
/** Where the Great Barrier Reef may stand: a reef off Queensland. */
export declare const candidate: NaturalWonderCandidate;
/**
 * What its square gives a city working it, on top of its terrain's. Civilization V's (Brave New World): 2 food, 1 production, 1 gold, 2 science.
 *  Its gold and its science are both trade here, as trade is what pays for both.
 */
export declare const yields: WonderYields;
/** The Great Barrier Reef in `game`: a candidate for its world, and what its square gives. */
export declare const register: (game: Game) => void;
export default register;
