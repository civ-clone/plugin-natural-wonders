import {
  EarthStartTileRegistry,
  instance as earthStartTileRegistryInstance,
} from '@civ-clone/civ1-earth-generator/EarthStartTileRegistry';
import EarthStartSquares from '@civ-clone/core-natural-wonder/Rules/EarthStartSquares';
import EarthStartTile from '@civ-clone/civ1-earth-generator/EarthStartTile';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { isEarthGeneratorId } from '@civ-clone/civ1-earth-generator/EarthMap';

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
export const earthStartSquares = (
  world: World,
  earthStartTileRegistry: EarthStartTileRegistry = earthStartTileRegistryInstance
): Tile[] => {
  if (
    world.topologyId() === 'staggered-iso' ||
    !isEarthGeneratorId(world.generatorId())
  ) {
    return [];
  }

  return earthStartTileRegistry
    .entries()
    .map((startTile): Tile | null => {
      if (startTile instanceof EarthStartTile) {
        return startTile.startTileForMapOrNull(world);
      }

      if (world.topologyId() !== 'square') {
        return null;
      }

      try {
        return startTile.startTileForMap(world);
      } catch (e) {
        return null;
      }
    })
    .filter((tile): tile is Tile => tile !== null);
};

/**
 * Natural wonders on Civilization's Earth in `game`: no wonder stands on or beside a square a civilization starts on,
 *  as `game`'s own start tiles have them where it has its own (civ1-game's `earthStartTiles`), or else the shared ones.
 */
export const register = (
  game: Game,
  earthStartTileRegistry: EarthStartTileRegistry = (
    game as Game & { earthStartTiles?: EarthStartTileRegistry }
  ).earthStartTiles ?? earthStartTileRegistryInstance
): void => {
  game.rules.register(
    new EarthStartSquares(
      new Effect((world: World): Tile[] =>
        earthStartSquares(world, earthStartTileRegistry)
      )
    )
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
