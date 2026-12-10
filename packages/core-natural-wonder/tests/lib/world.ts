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
