import {
  AndRule,
  entryGuard,
  goodyHutGuard,
  improvementGuard,
  seatGuard,
  warmingGuard,
  worldBuiltGuard,
} from './lib/guards';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import NaturalWonder from './NaturalWonder';
import NaturalWonderCandidate from './Candidate';
import Shaped from '@civ-clone/core-world/Rules/Shaped';
import Tile from '@civ-clone/core-world/Tile';
import TileYield from '@civ-clone/core-world/Rules/Yield';
import World from '@civ-clone/core-world/World';
import Yield from '@civ-clone/core-yield/Yield';
import NaturalWonderDiscovery from './Discovery';
import Player from '@civ-clone/core-player/Player';
import VisibilityChanged from '@civ-clone/core-player-world/Rules/Player/VisibilityChanged';
import { candidatesOf } from './Candidates';
import discover from './lib/discover';
import naturalWonderOn from './lib/naturalWonderOn';
import placeNaturalWonders from './lib/place';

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
export const registerNaturalWonders = (
  game: Game,
  guards: Guards = {}
): void => {
  game.classes.register(NaturalWonder, NaturalWonderDiscovery);

  game.rules.register(
    new Shaped(
      'core-natural-wonder:world/shaped/place-natural-wonders',
      new Effect((world: World): void => {
        placeNaturalWonders({
          world,
          candidates: candidatesOf(game).entries(),
          terrainFeatures: game.terrainFeatures,
          rules: game.rules,
          randomNumberGenerator: game.rng,
        });
      })
    ),
    warmingGuard(game.terrainFeatures),
    improvementGuard(game.terrainFeatures, game.rules),
    goodyHutGuard(game.terrainFeatures),
    worldBuiltGuard(game.terrainFeatures, game.goodyHuts),
    // A player who sees a wonder's square for the first time discovers it (`discover`).
    new VisibilityChanged(
      'core-natural-wonder:player/visibility-changed/discover',
      new Effect((tile: Tile, player: Player): void => {
        discover(game, tile, player);
      })
    )
  );

  if (guards.entry !== undefined) {
    game.rules.register(
      entryGuard(guards.entry, game.terrainFeatures) as never
    );
  }

  if (guards.seat !== undefined) {
    game.rules.register(seatGuard(guards.seat, game.terrainFeatures) as never);
  }
};

/**
 * What a city working `Wonder`'s square gains of each of `yields`, on top of what the square's terrain gives, as a
 *  special resource's does, each a rule with the id `<owner>:tile/yield/<wonder>-<yield>`.
 */
export const wonderYieldRules = (
  game: Game,
  owner: string,
  Wonder: typeof NaturalWonder,
  yields: WonderYields
): TileYield[] =>
  yields
    .filter(([, value]) => value !== 0)
    .map(
      ([YieldType, value]) =>
        new TileYield(
          `${owner}:tile/yield/${Wonder.name.toLowerCase()}-${YieldType.name.toLowerCase()}`,
          new Criterion(
            (tile: Tile): boolean =>
              naturalWonderOn(tile, game.terrainFeatures) instanceof Wonder
          ),
          new Effect((): Yield => new YieldType(value, Wonder.name)),
          // What it gives, for the Civilopedia.
          new Description({
            type: 'terrain_yield',
            subject: Wonder,
            yield: YieldType,
            value,
          })
        )
    );

/**
 * A natural wonder in `game`: its class, saved and loaded as its terrain's feature; a candidate for its worlds; and
 *  what its square gives (`wonderYieldRules`).
 */
export const registerNaturalWonder = (
  game: Game,
  owner: string,
  candidate: NaturalWonderCandidate,
  yields: WonderYields
): void => {
  candidatesOf(game).register(candidate);
  game.classes.register(candidate.Wonder);
  game.availableTerrainFeatures.register(candidate.Wonder);
  game.rules.register(
    ...wonderYieldRules(game, owner, candidate.Wonder, yields)
  );
};
