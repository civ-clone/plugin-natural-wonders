import { registerNaturalWonder, registerNaturalWonders } from '../register';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import NaturalWonder from '../NaturalWonder';
import NaturalWonderDiscovered from '../Rules/NaturalWonderDiscovered';
import NaturalWonderDiscovery from '../Discovery';
import Player from '@civ-clone/core-player/Player';
import PlayerWorld from '@civ-clone/core-player-world/PlayerWorld';
import World from '@civ-clone/core-world/World';
import { SOMEWHERE, buildWorld, island, placedAt } from './lib/world';
import { expect } from 'chai';
import { naturalWonderDiscoveries } from '../Discovery';

class TestSpring extends NaturalWonder {}
class TestCivilization extends Civilization {}

// A game whose world (the Earth, 9 by 7) has a wonder at 4,3, with `players`' sight of it, and what it told.
const setUp = async (): Promise<{
  game: Game;
  world: World;
  told: NaturalWonderDiscovery[];
  seer: (civilization?: Civilization) => PlayerWorld;
}> => {
  const game = new Game(),
    told: NaturalWonderDiscovery[] = [];

  registerNaturalWonders(game);
  registerNaturalWonder(
    game,
    'test',
    {
      Wonder: TestSpring,
      sitsOn: [Grassland],
      at: SOMEWHERE,
    },
    []
  );
  game.rules.register(
    new NaturalWonderDiscovered(
      new Effect((discovery: NaturalWonderDiscovery): void => {
        told.push(discovery);
      })
    )
  );

  const world = await placedAt(4, 3, () => buildWorld(game, island(9, 7)));

  return {
    game,
    world,
    told,
    seer: (civilization = new TestCivilization()): PlayerWorld => {
      const player = new Player(game.rules);

      player.setCivilization(civilization);

      return new PlayerWorld(player, world, game.rules);
    },
  };
};

describe('discovering natural wonders', (): void => {
  it('records the first player to see a wonder as its first discoverer, and the next as a later one', async (): Promise<void> => {
    const { game, world, told, seer } = await setUp(),
      first = seer(),
      second = seer();

    first.register(world.get(3, 3));

    expect(told).eql([]);

    first.register(world.get(4, 3));
    second.register(...world.entries());

    expect(
      told.map((discovery) => [
        discovery.player(),
        discovery.first(),
        discovery.wonder().constructor.name,
      ])
    ).eql([
      [first.player(), true, 'TestSpring'],
      [second.player(), false, 'TestSpring'],
    ]);
    expect(game.extension(naturalWonderDiscoveries).entries()).eql(told);
  });

  it('counts the whole map seen at once (a map shared or revealed) as seeing it', async (): Promise<void> => {
    const { world, told, seer } = await setUp(),
      player = seer();

    player.register(...world.entries());

    expect(told.map((discovery) => discovery.first())).eql([true]);
  });

  it('never lets a player discover a wonder twice', async (): Promise<void> => {
    const { game, world, told, seer } = await setUp(),
      player = seer(),
      wonderSquare = world.get(4, 3);

    player.register(wonderSquare);

    // The engine asks only for a square that's new to them; asked again (another player world of theirs, say), the
    //  record still stands.
    const again = new PlayerWorld(player.player(), world, game.rules);

    again.register(wonderSquare);

    expect(told.length).equal(1);
  });

  it('never lets the barbarians discover anything, nor come first', async (): Promise<void> => {
    const { world, told, seer } = await setUp();

    seer(new Barbarian()).register(...world.entries());

    expect(told).eql([]);

    const player = seer();

    player.register(...world.entries());

    expect(told.map((discovery) => discovery.first())).eql([true]);
  });

  it('records the turn it was discovered on', async (): Promise<void> => {
    const { game, world, told, seer } = await setUp();

    game.turn.increment();
    game.turn.increment();

    seer().register(world.get(4, 3));

    expect(told[0].turn()).equal(game.turn.value());
  });
});
