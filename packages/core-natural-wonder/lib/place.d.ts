import NaturalWonder from '../NaturalWonder';
import NaturalWonderCandidate from '../Candidate';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import TerrainFeatureRegistry from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import { RealPlaces } from './realPlaces';
export type Placed = {
  Wonder: typeof NaturalWonder;
  tile: Tile;
};
export interface PlaceOptions {
  world: World;
  candidates: NaturalWonderCandidate[];
  terrainFeatures: TerrainFeatureRegistry;
  rules: RuleRegistry;
  randomNumberGenerator: () => number;
  /** Where the world's map puts real places: `realPlaces`, unless a test gives its own. */
  places?: RealPlaces;
}
/** How many natural wonders a world with `land` squares of land is given at random. */
export declare const wonderCount: (land: number) => number;
/**
 * Whether the squares of `tile`'s own kind around it stay joined to each other without it, through the squares within
 *  two of it: a wonder nobody can pass mustn't cut a strip of land, or a strait, in two.
 */
export declare const keepsNeighboursJoined: (tile: Tile) => boolean;
/** Whether `candidate` could stand on `tile` at random: its terrain, its coast, and nothing else on it. */
export declare const fits: (
  candidate: NaturalWonderCandidate,
  tile: Tile,
  terrainFeatures: TerrainFeatureRegistry
) => boolean;
/**
 * Puts `candidate`'s wonder on `tile`: the square is given the terrain it `becomes` first, if it has another, then
 *  whatever features it has are taken off (a special resource has no place on a wonder) and the wonder is put on its
 *  terrain. `false`, changing nothing, where the square is of the other kind, land or water, from the wonder's.
 */
export declare const putOn: (
  candidate: NaturalWonderCandidate,
  tile: Tile,
  terrainFeatures: TerrainFeatureRegistry,
  rules: RuleRegistry
) => boolean;
/**
 * Gives `world` its natural wonders from `candidates`, and says where each went.
 *
 * On a map of the Earth (`places.locate` knows it), each candidate goes to the square nearest its real place
 *  (`places.nearest`) that suits it: of its kind, land, or the sea beside the land for one on water (or the open sea,
 *  where there's no coast that near), with no wonder on it, not cutting its land or sea in two
 *  (`keepsNeighboursJoined`). One with no such square is left out, and no other is placed: the Earth is the real one.
 *  The real place decides, so what `fits` asks of a tile at random isn't asked here: the tile's terrain (`sitsOn`;
 *  a wonder that `becomes` a terrain is given it), the rows at the poles (`POLE_ROWS`; no real place is near one),
 *  or, for a wonder on land, a coast.
 *  Elsewhere, `wonderCount` of them, chosen at random, each on a square it fits (`fits`), at random, at least
 *  `WONDER_DISTANCE` from the others. A candidate no square fits is passed over for the next. Every choice is
 *  `randomNumberGenerator`'s, so a world made from the same seed has the same wonders in the same places.
 *
 * Either way, no wonder stands on or beside a square the map fixes for a player to start on (`places.startSquares`).
 */
export declare const placeNaturalWonders: ({
  world,
  candidates,
  terrainFeatures,
  rules,
  randomNumberGenerator,
  places,
}: PlaceOptions) => Placed[];
export default placeNaturalWonders;
