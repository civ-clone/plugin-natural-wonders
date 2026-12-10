import { EarthSquares } from '@civ-clone/core-natural-wonder/Candidate';
/**
 * Where Mount Fuji stands on each of the Earth's maps, by its key (`earthKey`).
 *
 * Chosen by `tools/earthSquares.js` from the maps as the engine makes them: the square nearest the real place that the
 *  wonder could stand on, on the land it belongs to, at least 2 squares from anyone's start.
 *
 * None on the maps whose Japan is a single square, its start: there's no room for it there.
 */
export declare const earth: EarthSquares;
export default earth;
