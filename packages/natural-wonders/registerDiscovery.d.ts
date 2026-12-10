import Game from '@civ-clone/core-game/Game';
import NaturalWonderDiscovery from '@civ-clone/core-natural-wonder/Discovery';
/** The event a discovery is told by, with the discovery and the gold it brought: the UI package's notice. */
export declare const DISCOVERED_EVENT = "natural-wonders:discovered";
/** The gold `discovery` brings its player. */
export declare const finderGold: (discovery: NaturalWonderDiscovery) => number;
/**
 * A player who discovers a natural wonder in `game` gains its finder's gold (`finderGold`), in their treasury, and
 *  the discovery is told (`DISCOVERED_EVENT`). A player with no gold treasury (a rule set without one) gains nothing,
 *  and is still told.
 */
export declare const registerDiscovery: (game: Game) => void;
export default registerDiscovery;
