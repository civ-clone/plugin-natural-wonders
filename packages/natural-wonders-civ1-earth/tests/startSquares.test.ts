import '@civ-clone/civ1-earth-generator/registerEarthStartTiles';
import { earthMaps } from '@civ-clone/civ1-earth-generator/EarthMaps';
import { earthStartSquares } from '../registerRules';
import { expect } from 'chai';
import { hexEarthMaps } from '@civ-clone/civ1-earth-generator/HexEarthMaps';
import { instance as earthStartTileRegistryInstance } from '@civ-clone/civ1-earth-generator/EarthStartTileRegistry';
import World from '@civ-clone/core-world/World';

// A stand-in world that knows only its grid, its generator, its size and where its squares are.
const worldOf = (
  topologyId: string,
  generatorId: string | null,
  width: number,
  height: number
): World =>
  ({
    width: () => width,
    height: () => height,
    topologyId: () => topologyId,
    generatorId: () => generatorId,
    get: (x: number, y: number) => ({ x, y }),
  } as unknown as World);

describe('the start squares of Civilization’s Earth', (): void => {
  it('are each civilization’s start on each square map', (): void => {
    earthMaps.forEach(({ width, height }) => {
      const world = worldOf('square', 'earth', width, height);

      expect(earthStartSquares(world)).eql(
        earthStartTileRegistryInstance
          .entries()
          .map((startTile) => startTile.startTileForMap(world))
      );
      expect(earthStartSquares(world).length).gt(0);
    });
  });

  it('are the starts on each hexagonal map', (): void => {
    hexEarthMaps.forEach(
      ({ generatorId, map: { topologyId, width, height }, startTiles }) => {
        expect(
          earthStartSquares(worldOf(topologyId, generatorId, width, height))
        ).to.have.deep.members(startTiles.map(([, square]) => square));
      }
    );
  });

  it('are none on any other world, Civilization II’s Earth included', (): void => {
    expect(earthStartSquares(worldOf('square', null, 80, 50))).eql([]);
    expect(earthStartSquares(worldOf('square', 'other', 80, 50))).eql([]);
    expect(earthStartSquares(worldOf('staggered-iso', 'earth', 50, 80))).eql(
      []
    );
  });
});
