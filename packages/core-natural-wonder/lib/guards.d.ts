import Built from '@civ-clone/core-tile-improvement/Rules/Built';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import TerrainFeatureRegistry from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import WarmedTerrain from '@civ-clone/base-global-warming/Rules/WarmedTerrain';
/** Whether `tile` has a natural wonder: nothing may stand on it, start on it, or change its terrain. */
export declare const isWonderSquare: (
  terrainFeatures: TerrainFeatureRegistry
) => (tile: Tile) => boolean;
/**
 * A rule class the engine asks whether something may be done with a square, every rule's answer combined with "and":
 *  it is given the rule's id, a criterion and an effect, as any `Rule` is.
 */
export type AndRule<A extends unknown[]> = new (
  id: string,
  ...values: (Criterion<A> | Effect<A, boolean>)[]
) => unknown;
/**
 * The rule refusing a unit the square of a natural wonder: whatever moves it there (a step, a landing, a route that
 *  ends there) asks the engine's entry rule, given the unit, the square it is on and the square it would enter.
 */
export declare const entryGuard: <A extends [unknown, Tile, Tile]>(
  Rule: AndRule<A>,
  terrainFeatures: TerrainFeatureRegistry
) => unknown;
/** The rule refusing a player a start on the square of a natural wonder, given the square the picker considers. */
export declare const seatGuard: <A extends [Tile, ...unknown[]]>(
  Rule: AndRule<A>,
  terrainFeatures: TerrainFeatureRegistry
) => unknown;
/**
 * Global warming leaves a natural wonder's square as it is: the first terrain a `WarmedTerrain` rule names decides, and
 *  this one comes before a rule set's (`High`), naming the square's own, which leaves it unchanged.
 */
export declare const warmingGuard: (
  terrainFeatures: TerrainFeatureRegistry
) => WarmedTerrain;
/**
 * Nothing built stays on a natural wonder's square: a tile improvement put there (pollution, which no unit makes) is
 *  taken straight off again, as the rule set takes one off (`Removed`). After the rule set's own `Built` rules (`Low`),
 *  so that it is there to take off.
 */
export declare const improvementGuard: (
  terrainFeatures: TerrainFeatureRegistry,
  rules: RuleRegistry
) => Built;
