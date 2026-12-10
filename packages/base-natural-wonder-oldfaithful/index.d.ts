import { WonderYields } from '@civ-clone/core-natural-wonder/register';
import Game from '@civ-clone/core-game/Game';
import OldFaithful from './OldFaithful';
import NaturalWonderCandidate from '@civ-clone/core-natural-wonder/Candidate';
export { OldFaithful };
/** Where Old Faithful may stand: a geyser in Yellowstone. */
export declare const candidate: NaturalWonderCandidate;
/**
 * What its square gives a city working it, on top of its terrain's. Civilization V's (Brave New World): 2 science, 3 happiness while in your lands.
 *  Its science is trade here. Happiness from a square has no place in these rules.
 */
export declare const yields: WonderYields;
/** Old Faithful in `game`: a candidate for its world, and what its square gives. */
export declare const register: (game: Game) => void;
export default register;
