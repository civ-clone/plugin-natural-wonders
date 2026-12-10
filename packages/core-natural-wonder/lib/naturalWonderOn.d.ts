import NaturalWonder from '../NaturalWonder';
import TerrainFeatureRegistry from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
/** The natural wonder on `tile`, or `null`. */
export declare const naturalWonderOn: (
  tile: Tile,
  terrainFeatures: TerrainFeatureRegistry
) => NaturalWonder | null;
export default naturalWonderOn;
