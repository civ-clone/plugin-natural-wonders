import NaturalWonder from './NaturalWonder';
import Terrain from '@civ-clone/core-terrain/Terrain';
/** A square of one of the Earth's maps, as `earthKey` names the map. */
export type EarthSquare = {
    x: number;
    y: number;
};
/**
 * Where a wonder stands on each of the Earth's maps it has a place on, by the map's key (`earthKey`): `'80x50'` for
 *  the square grid's, `'hex-odd-r/earth-civ5/80x52'` for another grid's.
 */
export type EarthSquares = {
    [mapKey: string]: EarthSquare;
};
/**
 * A natural wonder a world can be given: its class, and what it needs of the square it stands on.
 *
 * - `sitsOn`: the terrains a square may have for the wonder to be placed on it at random;
 * - `becomes`: the terrain the square is given first, if it has another (a peak becomes Mountains). Always of the same
 *   kind as `sitsOn`'s, land or water, as the world's land masses are made before it is placed;
 * - `coast`: whether the square must lie beside the other kind (a reef beside land);
 * - `earth`: its real place on each of the Earth's maps that has one. A map without one gives it no place at random
 *   either, as the Earth is the real one.
 */
export interface NaturalWonderCandidate {
    Wonder: typeof NaturalWonder;
    sitsOn: (typeof Terrain)[];
    becomes?: typeof Terrain;
    coast?: boolean;
    earth: EarthSquares;
}
export default NaturalWonderCandidate;
