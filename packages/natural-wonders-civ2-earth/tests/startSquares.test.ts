import { earthMaps, startTilesOn } from '@civ-clone/civ2-earth-generator';
import { earthStartSquares } from '../registerRules';
import { expect } from 'chai';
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

describe('the start squares of Civilization II’s Earth', (): void => {
  it('are the starts on each of its maps', (): void => {
    earthMaps.forEach((map) => {
      const squares = earthStartSquares(
        worldOf('staggered-iso', 'earth', map.width, map.height)
      );

      expect(squares).eql(startTilesOn(map));
      expect(squares.length).gt(0);
    });
  });

  it('are none on any other world, Civilization’s Earth included', (): void => {
    expect(earthStartSquares(worldOf('square', 'earth', 80, 50))).eql([]);
    expect(earthStartSquares(worldOf('staggered-iso', null, 50, 80))).eql([]);
    expect(earthStartSquares(worldOf('staggered-iso', 'earth', 51, 80))).eql(
      []
    );
  });
});
