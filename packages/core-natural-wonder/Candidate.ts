import NaturalWonder from './NaturalWonder';
import { RealPlace } from './lib/realPlaces';
import Terrain from '@civ-clone/core-terrain/Terrain';

/**
 * A natural wonder a world can be given: its class, and what it needs of the square it stands on.
 *
 * - `sitsOn`: the terrains a square may have for the wonder to be placed on it at random, or `Land` or `Water` for any
 *   of either, as rules can tell the sea by a coast from the ocean;
 * - `becomes`: the terrain the square is given first, if it has another (a peak becomes Mountains). Always of the same
 *   kind as `sitsOn`'s, land or water, as the world's land masses are made before it is placed;
 * - `coast`: whether the square must lie beside the other kind (a reef beside land);
 * - `at`: where it really is, for a world that is a map of the Earth to put it there (`realPlaces`).
 */
export interface NaturalWonderCandidate {
  Wonder: typeof NaturalWonder;
  sitsOn: (typeof Terrain)[];
  becomes?: typeof Terrain;
  coast?: boolean;
  at: RealPlace;
}

export default NaturalWonderCandidate;
