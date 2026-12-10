import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';

/** Where something really is on the Earth, in degrees: north and east are positive. */
export interface RealPlace {
  latitude: number;
  longitude: number;
}

/**
 * The square a wonder wants at its real place: `'land'`, or `'coast'`, the sea beside the land (a reef, an island
 *  volcano).
 */
export type PlaceKind = 'land' | 'coast';

/**
 * Where the world's map puts real places: the one module that asks the engine, so the rest of the package doesn't
 *  change when the engine's answer does.
 *
 * - `squareAt`: the square of `kind` nearest `place` on `world`, or `null` where the world isn't a map of the Earth,
 *   or the map has no such square near it;
 * - `startSquares`: the squares players start on that the world's map fixes (the Earth's), which no wonder may stand
 *   on or beside.
 *
 * Both are stubs until the engine's rule is published: a map of the Earth places its wonders at random, as any other
 *  world does.
 */
export interface RealPlaces {
  squareAt(
    rules: RuleRegistry,
    world: World,
    place: RealPlace,
    kind: PlaceKind
  ): Tile | null;
  startSquares(rules: RuleRegistry, world: World): Tile[];
}

export const realPlaces: RealPlaces = {
  // TODO: the engine's rule for the square at a latitude and longitude, once published.
  squareAt: (): Tile | null => null,
  // TODO: the engine's fixed start squares, once published.
  startSquares: (): Tile[] => [],
};

export default realPlaces;
