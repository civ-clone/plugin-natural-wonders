import Game from '@civ-clone/core-game/Game';
/**
 * Natural wonders in `game`: the world is given them as it is made, from Mount Fuji, the Great Barrier Reef, Old
 *  Faithful, Uluru, Krakatoa and Mount Kilimanjaro, in that order of candidates. A glue package adds more where
 *  another add-on is in the game too (Religion's three, `natural-wonders-religion`). A player who discovers one gains
 *  happiness or gold (`registerDiscovery`).
 */
export declare const register: (game: Game) => void;
export default register;
