import NaturalWonder from '../NaturalWonder';
import TerrainFeatureRegistry from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';

/** The natural wonder on `tile`, or `null`. */
export const naturalWonderOn = (
  tile: Tile,
  terrainFeatures: TerrainFeatureRegistry
): NaturalWonder | null =>
  (terrainFeatures
    .getByTerrain(tile.terrain())
    .find((feature) => feature instanceof NaturalWonder) as
    | NaturalWonder
    | undefined) ?? null;

export default naturalWonderOn;
