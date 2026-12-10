import {
  earthGeneratorId,
  findEarthMap,
  startTilesOn,
} from '@civ-clone/civ2-earth-generator';
import EarthStartSquares from '@civ-clone/core-natural-wonder/Rules/EarthStartSquares';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import { defaultGame } from '@civ-clone/core-game/defaultGame';

/**
 * The start squares of civ2-earth-generator's Earth, on the staggered isometric grid, as Civilization II's rules find a
 *  player's (civ2-world's `pick-start-tile`): the map's own starts, then those by place. Any other world has none here.
 */
export const earthStartSquares = (world: World): Tile[] => {
  const map =
    world.topologyId() === 'staggered-iso' &&
    world.generatorId() === earthGeneratorId
      ? findEarthMap(world.width(), world.height())
      : null;

  return map === null
    ? []
    : startTilesOn(map).map(({ x, y }) => world.get(x, y));
};

/** Natural wonders on Civilization II's Earth in `game`: no wonder stands on or beside a square a civilization starts on. */
export const register = (game: Game): void => {
  game.rules.register(
    new EarthStartSquares(
      new Effect((world: World): Tile[] => earthStartSquares(world))
    )
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
