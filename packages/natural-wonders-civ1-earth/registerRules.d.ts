import { EarthStartTileRegistry } from '@civ-clone/civ1-earth-generator/EarthStartTileRegistry';
import Game from '@civ-clone/core-game/Game';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
/**
 * The start squares of civ1-earth-generator's Earths, square and hexagonal, as Civilization's rules find a player's
 *  (civ1-world's `pick-start-tile`): every civilization's registered start on the map, then those by place. A start of
 *  the kind that knows only the square map's is that map's alone. Any other world, Civilization II's Earth included,
 *  has none here.
 *
 * The starts by place are searched for on the world's land, so they're worked out when the wonders are placed, at
 *  `Shaped`, and `EarthStartTileRegistry` keeps them for the world from then on. A `Shaped` rule registered after the
 *  add-on's that changed the land would leave them as they were before it. None does.
 */
export declare const earthStartSquares: (
  world: World,
  earthStartTileRegistry?: EarthStartTileRegistry
) => Tile[];
/**
 * Natural wonders on Civilization's Earth in `game`: no wonder stands on or beside a square a civilization starts on,
 *  as `game`'s own start tiles have them where it has its own (civ1-game's `earthStartTiles`), or else the shared ones.
 */
export declare const register: (
  game: Game,
  earthStartTileRegistry?: EarthStartTileRegistry
) => void;
export default register;
