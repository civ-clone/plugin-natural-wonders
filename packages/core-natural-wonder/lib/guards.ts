import Built from '@civ-clone/core-tile-improvement/Rules/Built';
import Criterion from '@civ-clone/core-rule/Criterion';
import GoodyHutRegistry from '@civ-clone/core-goody-hut/GoodyHutRegistry';
import World from '@civ-clone/core-world/World';
import WorldBuilt from '@civ-clone/core-world/Rules/Built';
import Distribution from '@civ-clone/core-goody-hut/Rules/Distribution';
import Effect from '@civ-clone/core-rule/Effect';
import High from '@civ-clone/core-rule/Priorities/High';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TerrainFeatureRegistry from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import WarmedTerrain from '@civ-clone/base-global-warming/Rules/WarmedTerrain';
import naturalWonderOn from './naturalWonderOn';

// What keeps a natural wonder's square as it is, in one place: the engine's seams for what may stand on a square and
//  where a player may start are new, and their shape may still change.

/** Whether `tile` has a natural wonder: nothing may stand on it, start on it, or change its terrain. */
export const isWonderSquare =
  (terrainFeatures: TerrainFeatureRegistry) =>
  (tile: Tile): boolean =>
    naturalWonderOn(tile, terrainFeatures) !== null;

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
 *  ends there) asks the engine's entry rule (`CanEnter`), given the unit, the square it would enter and the square it
 *  is on.
 */
export const entryGuard = <A extends [unknown, Tile, Tile]>(
  Rule: AndRule<A>,
  terrainFeatures: TerrainFeatureRegistry
) =>
  new Rule(
    'core-natural-wonder:unit/enter/not-a-wonder',
    new Criterion<A>((...[, to]: A): boolean =>
      isWonderSquare(terrainFeatures)(to)
    ),
    new Effect<A, boolean>((): boolean => false)
  );

/**
 * The rule refusing a player a start on the square of a natural wonder, given the square the picker considers
 *  (`StartTileAllowed`).
 */
export const seatGuard = <A extends [Tile, ...unknown[]]>(
  Rule: AndRule<A>,
  terrainFeatures: TerrainFeatureRegistry
) =>
  new Rule(
    'core-natural-wonder:player/start/not-a-wonder',
    new Criterion<A>((...[tile]: A): boolean =>
      isWonderSquare(terrainFeatures)(tile)
    ),
    new Effect<A, boolean>((): boolean => false)
  );

/**
 * Global warming leaves a natural wonder's square as it is: the first terrain a `WarmedTerrain` rule names decides, and
 *  this one comes before a rule set's (`High`), naming the square's own, which leaves it unchanged.
 */
export const warmingGuard = (
  terrainFeatures: TerrainFeatureRegistry
): WarmedTerrain =>
  new WarmedTerrain(
    'core-natural-wonder:world/warmed-terrain/not-a-wonder',
    new High(),
    new Criterion((tile: Tile): boolean =>
      isWonderSquare(terrainFeatures)(tile)
    ),
    new Effect(
      (tile: Tile): typeof Terrain =>
        tile.terrain().constructor as typeof Terrain
    )
  );

/**
 * Nothing built stays on a natural wonder's square: a tile improvement put there (pollution, which no unit makes) is
 *  taken straight off again, as the rule set takes one off (`Removed`). After the rule set's own `Built` rules (`Low`),
 *  so that it is there to take off.
 */
export const improvementGuard = (
  terrainFeatures: TerrainFeatureRegistry,
  rules: RuleRegistry
): Built =>
  new Built(
    'core-natural-wonder:tile-improvement/built/not-on-a-wonder',
    new Low(),
    new Criterion((tile: Tile): boolean =>
      isWonderSquare(terrainFeatures)(tile)
    ),
    new Effect((tile: Tile, tileImprovement: TileImprovement): void => {
      rules.process(Removed, tile, tileImprovement);
    })
  );

/** No goody hut is put on a natural wonder's square: one a unit could never reach to take. */
export const goodyHutGuard = (
  terrainFeatures: TerrainFeatureRegistry
): Distribution =>
  new Distribution(
    'core-natural-wonder:goody-hut/distribution/not-on-a-wonder',
    new Criterion(
      (tile: Tile): boolean => !isWonderSquare(terrainFeatures)(tile)
    )
  );

/**
 * Nothing the rule set puts on the world once it's built stays on a natural wonder's square: a special resource or a
 *  goody hut placed without asking (civ1's patterned ones) is taken off again. After the rule set's own world `Built`
 *  rules (`Low`), so that they have placed theirs.
 */
export const worldBuiltGuard = (
  terrainFeatures: TerrainFeatureRegistry,
  goodyHuts: GoodyHutRegistry
): WorldBuilt =>
  new WorldBuilt(
    'core-natural-wonder:world/built/nothing-on-a-wonder',
    new Low(),
    new Effect((world: World): void =>
      world.entries().forEach((tile: Tile): void => {
        const wonder = naturalWonderOn(tile, terrainFeatures);

        if (wonder === null) {
          return;
        }

        terrainFeatures.unregister(
          ...terrainFeatures
            .getByTerrain(tile.terrain())
            .filter((feature) => feature !== wonder)
        );

        const hut = goodyHuts.getByTile(tile);

        if (hut !== null) {
          goodyHuts.unregister(hut);
        }
      })
    )
  );
