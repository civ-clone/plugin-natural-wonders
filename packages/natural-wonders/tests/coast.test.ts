import { buildWorld, island } from '../../core-natural-wonder/tests/lib/world';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import High from '@civ-clone/core-rule/Priorities/High';
import Shaped from '@civ-clone/core-world/Rules/Shaped';
import Tile from '@civ-clone/core-world/Tile';
import { Water } from '@civ-clone/core-terrain/Types';
import World from '@civ-clone/core-world/World';
import { expect } from 'chai';
import naturalWonderOn from '@civ-clone/core-natural-wonder/lib/naturalWonderOn';
import registerGreatBarrierReef from '@civ-clone/base-natural-wonder-greatbarrierreef';
import registerKrakatoa from '@civ-clone/base-natural-wonder-krakatoa';
import { registerNaturalWonders } from '@civ-clone/core-natural-wonder/register';

// The sea beside the land, where a rule set tells it from the ocean, as Civilization III's does.
class Shallows extends Water {}

describe('the wonders of the sea', (): void => {
  (
    [
      ['Ocean', false],
      ['Shallows', true],
    ] as [string, boolean][]
  ).forEach(([name, hasShallows]) =>
    it(`stand beside the land, where the rules call it ${name}`, async (): Promise<void> => {
      const game = new Game();

      game.rng.restore(1, 0);

      if (hasShallows) {
        game.rules.register(
          new Shaped(
            'test:shallows',
            new High(),
            new Effect((world: World): void =>
              world
                .entries()
                .filter(
                  (tile: Tile) =>
                    tile.isWater() &&
                    tile.getNeighbours().some((other) => other.isLand())
                )
                .forEach((tile: Tile) => tile.setTerrain(new Shallows()))
            )
          )
        );
      }

      registerNaturalWonders(game);
      registerGreatBarrierReef(game);
      registerKrakatoa(game);

      const world = await buildWorld(game, island(30, 30)),
        placed = world
          .entries()
          .filter((tile) => naturalWonderOn(tile, game.terrainFeatures));

      expect(
        placed.map((tile) => [
          tile.terrain().constructor.name,
          tile.getNeighbours().some((other) => other.isLand()),
        ])
      ).to.deep.equal([
        [name, true],
        [name, true],
      ]);
      expect(
        placed
          .map(
            (tile) =>
              naturalWonderOn(tile, game.terrainFeatures)!.constructor.name
          )
          .sort()
      ).to.deep.equal(['GreatBarrierReef', 'Krakatoa']);
    })
  );
});
