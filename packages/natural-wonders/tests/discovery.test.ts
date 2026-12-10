import { DISCOVERED_EVENT, registerDiscovery } from '../registerDiscovery';
import { FIRST_FINDER_GOLD, LATER_FINDER_GOLD } from '../numbers';
import Game from '@civ-clone/core-game/Game';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import NaturalWonder from '@civ-clone/core-natural-wonder/NaturalWonder';
import NaturalWonderDiscovered from '@civ-clone/core-natural-wonder/Rules/NaturalWonderDiscovered';
import NaturalWonderDiscovery from '@civ-clone/core-natural-wonder/Discovery';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import Terrain from '@civ-clone/core-terrain/Terrain';
import { expect } from 'chai';

class TestSpring extends NaturalWonder {}

describe('the discovery bonus', (): void => {
  it('gives the first finder 250 gold, a later one 100, and tells of each', (): void => {
    const game = new Game(),
      wonder = new TestSpring(new Terrain()),
      [first, later] = [new Player(game.rules), new Player(game.rules)],
      told: [NaturalWonderDiscovery, number][] = [];

    [first, later].forEach((player) =>
      game.playerTreasuries.register(
        new PlayerTreasury(player, Gold, game.cityBuilds, game.rules)
      )
    );
    registerDiscovery(game);
    game.engine.on(DISCOVERED_EVENT, (discovery, gold) =>
      told.push([discovery, gold])
    );

    const discoveries = [
      new NaturalWonderDiscovery(wonder, first, 1, true),
      new NaturalWonderDiscovery(wonder, later, 2, false),
    ];

    discoveries.forEach((discovery) =>
      game.rules.process(NaturalWonderDiscovered, discovery)
    );

    expect(
      [first, later].map((player) =>
        game.playerTreasuries.getByPlayerAndType(player, Gold).value()
      )
    ).eql([FIRST_FINDER_GOLD, LATER_FINDER_GOLD]);
    expect(told).eql([
      [discoveries[0], 250],
      [discoveries[1], 100],
    ]);
  });

  it('still tells of a discovery when its player has no gold to gain', (): void => {
    const game = new Game(),
      told: number[] = [];

    registerDiscovery(game);
    game.engine.on(DISCOVERED_EVENT, (_, gold) => told.push(gold));

    game.rules.process(
      NaturalWonderDiscovered,
      new NaturalWonderDiscovery(
        new TestSpring(new Terrain()),
        new Player(game.rules),
        1,
        true
      )
    );

    expect(told).eql([0]);
  });
});
