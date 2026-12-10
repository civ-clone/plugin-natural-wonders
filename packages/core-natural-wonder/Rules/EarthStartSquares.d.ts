import Rule from '@civ-clone/core-rule/Rule';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
/**
 * The squares `world`'s map of the Earth fixes for players to start on, before anyone is seated: each package
 *  that knows a set's Earth answers for its own maps, and `[]` for any other world. No natural wonder stands on or
 *  beside one (`placeNaturalWonders`), so a civilization starts where its map says. Ask with `realPlaces.startSquares`.
 */
export declare class EarthStartSquares extends Rule<[World], Tile[]> {}
export default EarthStartSquares;
