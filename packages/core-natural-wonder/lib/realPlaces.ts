import {
  locateOnEarth,
  nearestOnEarth,
} from '@civ-clone/core-world-generator/lib/earthLocation';
import EarthStartSquares from '../Rules/EarthStartSquares';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';

/** Where something really is on the Earth, in degrees: north and east are positive. */
export interface RealPlace {
  latitude: number;
  longitude: number;
}

/** How far from a real place a wonder's square may be, in steps on the world's grid, as the Earth maps are drawn by hand. */
export const REAL_PLACE_REACH = 3;

/**
 * Where the world's map puts real places: the one module that asks the engine, so the rest of the package doesn't
 *  change when the engine's answer does.
 *
 * - `locate`: the square at `place` (core-world-generator's `EarthLocation` rules), or `null` where `world` isn't a
 *   map of the Earth any rule knows;
 * - `nearest`: the square nearest `place` that `matches`, within `REAL_PLACE_REACH` steps, or `null`;
 * - `startSquares`: the squares the world's map fixes for players to start on (`EarthStartSquares`), which no wonder
 *   may stand on or beside.
 */
export interface RealPlaces {
  locate(rules: RuleRegistry, world: World, place: RealPlace): Tile | null;
  nearest(
    rules: RuleRegistry,
    world: World,
    place: RealPlace,
    matches: (tile: Tile) => boolean
  ): Tile | null;
  startSquares(rules: RuleRegistry, world: World): Tile[];
}

export const realPlaces: RealPlaces = {
  locate: (rules, world, { latitude, longitude }) =>
    locateOnEarth(world, latitude, longitude, rules),
  nearest: (rules, world, { latitude, longitude }, matches) =>
    nearestOnEarth(
      world,
      latitude,
      longitude,
      { matches, radius: REAL_PLACE_REACH },
      rules
    ),
  startSquares: (rules, world) => [
    ...new Set(
      rules
        .process(EarthStartSquares, world)
        .flat()
        .filter((tile) => world.includes(tile))
    ),
  ],
};

export default realPlaces;
