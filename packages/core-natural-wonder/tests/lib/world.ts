import realPlaces from '../../lib/realPlaces';
import Desert from '@civ-clone/base-terrain-desert/Desert';
import Forest from '@civ-clone/base-terrain-forest/Forest';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import Hills from '@civ-clone/base-terrain-hills/Hills';
import Jungle from '@civ-clone/base-terrain-jungle/Jungle';
import Mountains from '@civ-clone/base-terrain-mountains/Mountains';
import Ocean from '@civ-clone/base-terrain-ocean/Ocean';
import Plains from '@civ-clone/base-terrain-plains/Plains';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tundra from '@civ-clone/base-terrain-tundra/Tundra';
import World from '@civ-clone/core-world/World';

const letters: { [letter: string]: typeof Terrain } = {
  D: Desert,
  F: Forest,
  G: Grassland,
  H: Hills,
  J: Jungle,
  M: Mountains,
  O: Ocean,
  P: Plains,
  T: Tundra,
};

/** A world laid out as `rows`, a letter a square (`letters`), made by a generator saying `id`. */
export class MapGenerator extends Generator {
  #rows: string[];
  #id: string | null;

  constructor(rows: string[], id: string | null = null) {
    super(rows.length, rows[0].length);

    this.#rows = rows;
    this.#id = id;
  }

  id(): string | null {
    return this.#id;
  }

  async generate(): Promise<Terrain[]> {
    return this.#rows.flatMap((row) =>
      row.split('').map((letter) => new letters[letter]())
    );
  }
}

/** `rows`, built as `game`'s world, so its `Shaped` rules run. */
export const buildWorld = (
  game: Game,
  rows: string[],
  id: string | null = null
): Promise<World> =>
  new World(new MapGenerator(rows, id), game.rules, game.landMasses).build();

/** A world `width` by `height` of land, `letter`, with a ring of ocean round it. */
export const island = (width: number, height: number, letter = 'G'): string[] =>
  new Array(height).fill(0).map((_, y) =>
    new Array(width)
      .fill(0)
      .map((_, x) =>
        y < 2 || y >= height - 2 || x < 2 || x >= width - 2 ? 'O' : letter
      )
      .join('')
  );

/** Anywhere: a real place for a candidate in a test, where it doesn't matter which. */
export const SOMEWHERE = { latitude: 0, longitude: 0 };

/**
 * `world` puts every real place at its square `x`, `y` until `restore()`, as a map of the Earth puts a wonder's: the
 *  stand-in for the engine's answer, which takes that square or none.
 */
export const realPlaceAt = (x: number, y: number): { restore: () => void } => {
  const { locate, nearest } = realPlaces;

  realPlaces.locate = (rules, world) => world.get(x, y);
  realPlaces.nearest = (rules, world, place, matches) =>
    matches(world.get(x, y)) ? world.get(x, y) : null;

  return {
    restore: () => {
      realPlaces.locate = locate;
      realPlaces.nearest = nearest;
    },
  };
};

/** What `build` makes, with every real place at `x`, `y` while it does (`realPlaceAt`). */
export const placedAt = async <T>(
  x: number,
  y: number,
  build: () => Promise<T>
): Promise<T> => {
  const place = realPlaceAt(x, y);

  try {
    return await build();
  } finally {
    place.restore();
  }
};
