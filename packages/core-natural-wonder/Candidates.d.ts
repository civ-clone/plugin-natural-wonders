import Game from '@civ-clone/core-game/Game';
import NaturalWonder from './NaturalWonder';
import NaturalWonderCandidate from './Candidate';
import Terrain from '@civ-clone/core-terrain/Terrain';
/** Thrown by `NaturalWonderCandidates.register` for a candidate it refuses, adding nothing. */
export declare class NaturalWonderCandidateError extends TypeError {}
/** Whether `TerrainType` is land or water, or is all land or all water (`Land`, `Water`), or `null` for neither. */
export declare const domainOf: (
  TerrainType: typeof Terrain
) => 'land' | 'water' | null;
/**
 * The natural wonders a game's world can be given, in the order they were registered: what the placement rule draws
 *  from as the world is made. Not saved: a world's wonders are its terrain's features once it is made, and a save
 *  carries those.
 */
export declare class NaturalWonderCandidates {
  #private;
  entries(): NaturalWonderCandidate[];
  /** The candidate for `Wonder`, or `null`. */
  get(Wonder: typeof NaturalWonder): NaturalWonderCandidate | null;
  /**
   * Adds each of `candidates`, checked first, all or none: a class that isn't a `NaturalWonder`, or whose name another
   *  candidate has; no terrain to sit on; terrains of both kinds, or a `becomes` of another kind from them; or a real
   *  place that isn't one.
   */
  register(...candidates: NaturalWonderCandidate[]): void;
}
/** `game`'s natural wonder candidates, made the first time they are asked for. */
export declare const candidatesOf: (game: Game) => NaturalWonderCandidates;
export default NaturalWonderCandidates;
