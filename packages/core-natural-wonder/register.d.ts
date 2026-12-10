import { AndRule } from './lib/guards';
import Game from '@civ-clone/core-game/Game';
import NaturalWonder from './NaturalWonder';
import NaturalWonderCandidate from './Candidate';
import Tile from '@civ-clone/core-world/Tile';
import TileYield from '@civ-clone/core-world/Rules/Yield';
import Yield from '@civ-clone/core-yield/Yield';
/** What a wonder's square gives a city working it, of each yield: `[[Food, 2], [Trade, 3]]`. */
export type WonderYields = [typeof Yield, number][];
export interface Guards {
  /** The engine's rule asked whether a unit may enter a square, with "and" (see `entryGuard`). */
  entry?: AndRule<[unknown, Tile, Tile]>;
  /** The engine's rule asked whether a player may start on a square, with "and" (see `seatGuard`). */
  seat?: AndRule<[Tile, ...unknown[]]>;
}
/**
 * Natural wonders in `game`: as its world is made, once its land is (`Shaped`), it is given wonders from its
 *  candidates (`candidatesOf`, which the wonders' own packages fill), with `game`'s random number generator. A player
 *  who first sees one discovers it, which is saved with the game (`naturalWonderDiscoveries`). Global warming leaves
 *  their squares as they are, and, with the engine's `guards`, no unit enters them and no player starts on them.
 */
export declare const registerNaturalWonders: (
  game: Game,
  guards?: Guards
) => void;
/**
 * What a city working `Wonder`'s square gains of each of `yields`, on top of what the square's terrain gives, as a
 *  special resource's does, each a rule with the id `<owner>:tile/yield/<wonder>-<yield>`.
 */
export declare const wonderYieldRules: (
  game: Game,
  owner: string,
  Wonder: typeof NaturalWonder,
  yields: WonderYields
) => TileYield[];
/**
 * A natural wonder in `game`: its class, saved and loaded as its terrain's feature; a candidate for its worlds; and
 *  what its square gives (`wonderYieldRules`).
 */
export declare const registerNaturalWonder: (
  game: Game,
  owner: string,
  candidate: NaturalWonderCandidate,
  yields: WonderYields
) => void;
