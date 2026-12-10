import Game from '@civ-clone/core-game/Game';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
/**
 * The start squares of civ2-earth-generator's Earth, on the staggered isometric grid, as Civilization II's rules find a
 *  player's (civ2-world's `pick-start-tile`): the map's own starts, then those by place. Any other world has none here.
 */
export declare const earthStartSquares: (world: World) => Tile[];
/** Natural wonders on Civilization II's Earth in `game`: no wonder stands on or beside a square a civilization starts on. */
export declare const register: (game: Game) => void;
export default register;
