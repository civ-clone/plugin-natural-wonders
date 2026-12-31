import Game from '@civ-clone/core-game/Game';
import NaturalWonder from './NaturalWonder';
import NaturalWonderCandidate from './Candidate';
import Terrain from '@civ-clone/core-terrain/Terrain';
import { Land, Water } from '@civ-clone/core-terrain/Types';

/** Thrown by `NaturalWonderCandidates.register` for a candidate it refuses, adding nothing. */
export class NaturalWonderCandidateError extends TypeError {}

/** Whether `TerrainType` is land or water, or is all land or all water (`Land`, `Water`), or `null` for neither. */
export const domainOf = (
  TerrainType: typeof Terrain
): 'land' | 'water' | null =>
  TerrainType.prototype instanceof Land || (TerrainType as unknown) === Land
    ? 'land'
    : TerrainType.prototype instanceof Water ||
      (TerrainType as unknown) === Water
    ? 'water'
    : null;

/**
 * The natural wonders a game's world can be given, in the order they were registered: what the placement rule draws
 *  from as the world is made. Not saved: a world's wonders are its terrain's features once it is made, and a save
 *  carries those.
 */
export class NaturalWonderCandidates {
  #candidates: NaturalWonderCandidate[] = [];

  entries(): NaturalWonderCandidate[] {
    return [...this.#candidates];
  }

  /** The candidate for `Wonder`, or `null`. */
  get(Wonder: typeof NaturalWonder): NaturalWonderCandidate | null {
    return (
      this.#candidates.find((candidate) => candidate.Wonder === Wonder) ?? null
    );
  }

  /**
   * Adds each of `candidates`, checked first, all or none: a class that isn't a `NaturalWonder`, or whose name another
   *  candidate has; no terrain to sit on; terrains of both kinds, or a `becomes` of another kind from them; or a real
   *  place that isn't one.
   */
  register(...candidates: NaturalWonderCandidate[]): void {
    const names = new Set(
      this.#candidates.map((candidate) => candidate.Wonder.name)
    );

    candidates.forEach((candidate) => {
      const { Wonder, sitsOn, becomes, at } = candidate ?? {},
        name = (Wonder as { name?: string } | undefined)?.name ?? '';

      if (
        typeof Wonder !== 'function' ||
        !(Wonder.prototype instanceof NaturalWonder)
      ) {
        throw new NaturalWonderCandidateError(
          `NaturalWonderCandidates: ${String(
            name || Wonder
          )} isn't a NaturalWonder (is a second copy of @civ-clone/core-natural-wonder installed?).`
        );
      }

      if (names.has(name)) {
        throw new NaturalWonderCandidateError(
          `NaturalWonderCandidates: there's a candidate named ${name} already.`
        );
      }

      if (!Array.isArray(sitsOn) || sitsOn.length === 0) {
        throw new NaturalWonderCandidateError(
          `NaturalWonderCandidates: ${name} sits on no terrain.`
        );
      }

      const domains = new Set(
        [...sitsOn, ...(becomes === undefined ? [] : [becomes])].map(
          (TerrainType) =>
            typeof TerrainType === 'function' ? domainOf(TerrainType) : null
        )
      );

      if (domains.size !== 1 || domains.has(null)) {
        throw new NaturalWonderCandidateError(
          `NaturalWonderCandidates: ${name}'s terrains must all be land, or all water: its square's kind can't change once the world's land masses are made.`
        );
      }

      if (
        typeof at?.latitude !== 'number' ||
        typeof at?.longitude !== 'number' ||
        !(Math.abs(at.latitude) <= 90) ||
        !(Math.abs(at.longitude) <= 180)
      ) {
        throw new NaturalWonderCandidateError(
          `NaturalWonderCandidates: ${name}'s real place isn't one: ${JSON.stringify(
            at
          )}.`
        );
      }

      names.add(name);
    });

    this.#candidates.push(
      ...candidates.map((candidate) => ({
        ...candidate,
        sitsOn: [...candidate.sitsOn],
        at: { ...candidate.at },
      }))
    );
  }
}

const byGame = new WeakMap<Game, NaturalWonderCandidates>();

/** `game`'s natural wonder candidates, made the first time they are asked for. */
export const candidatesOf = (game: Game): NaturalWonderCandidates => {
  let candidates = byGame.get(game);

  if (candidates === undefined) {
    candidates = new NaturalWonderCandidates();
    byGame.set(game, candidates);
  }

  return candidates;
};

export default NaturalWonderCandidates;
