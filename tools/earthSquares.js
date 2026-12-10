#!/usr/bin/env node
// Chooses each natural wonder's square on every Earth map `earthMaps.js` wrote, and prints them as each wonder's
//  `earth.ts` holds them:
//
//   node tools/earthSquares.js <directory earthMaps.js wrote>
//
// The maps aren't a projection of the globe, so where a place is on one is worked out from where the civilizations
//  start on it, each at a real city: a fit of map position to latitude and longitude, weighted to the starts nearest
//  the wonder. The wonder's square is the one nearest that which it could stand on (its terrain, and the coast for a
//  wonder at sea), with nothing joined only through it, and at least 2 squares from any start: no player starts on or
//  beside a wonder.

const fs = require('fs');
const path = require('path');
const createTopology = require('@civ-clone/core-world/topologies').default;

// Where each civilization starts, as latitude and longitude: its capital, or the city it is founded at.
const capitals = {
  American: [38.9, -77.0],
  Australian: [-33.9, 151.2],
  Aztec: [19.4, -99.1],
  Babylonian: [32.5, 44.4],
  Brazilian: [-22.9, -43.2],
  Carthaginian: [36.9, 10.3],
  Celtic: [47.0, -2.0],
  Chinese: [39.9, 116.4],
  Chukchi: [64.7, 177.5],
  Egyptian: [29.9, 31.2],
  English: [51.5, -0.1],
  Ethiopian: [14.1, 38.7],
  French: [48.9, 2.4],
  German: [52.5, 13.4],
  Greek: [38.0, 23.7],
  Inca: [-13.5, -72.0],
  Indian: [28.6, 77.2],
  Indonesian: [-6.2, 106.8],
  Japanese: [35.0, 135.8],
  Khmer: [13.4, 103.9],
  Kongo: [-6.3, 14.2],
  Malian: [16.8, -3.0],
  Mongol: [47.2, 102.8],
  Persian: [29.9, 52.9],
  Roman: [41.9, 12.5],
  Russian: [55.8, 37.6],
  Sioux: [44.0, -101.0],
  Spanish: [40.4, -3.7],
  Viking: [59.9, 10.7],
  Zulu: [-28.3, 31.4],
};

// Each wonder: where it is, the terrains it may stand on, the likeliest first (as its candidate has them), what it
//  becomes, if it does, and whose land it must be on (or beside, at sea), where a map has that civilization: a map
//  whose Japan is a single square has no Mount Fuji, rather than one on the mainland. Civilization II's Earth has no
//  Australians, nor Sri Lanka on the smaller maps.
const wonders = {
  MountFuji: {
    on: 'Japanese',
    becomes: 'Mountains',
    at: [35.36, 138.73],
    sitsOn: ['Mountains', 'Hills'],
  },
  GreatBarrierReef: {
    on: 'Australian',
    at: [-18.3, 147.7],
    sitsOn: ['Ocean'],
    coast: true,
  },
  OldFaithful: {
    on: 'Sioux',
    at: [44.46, -110.83],
    sitsOn: ['Plains', 'Grassland', 'Tundra', 'Hills', 'Forest'],
  },
  Uluru: {
    on: 'Australian',
    at: [-25.34, 131.04],
    sitsOn: ['Desert', 'Plains'],
  },
  Krakatoa: { at: [-6.1, 105.42], sitsOn: ['Ocean'], coast: true },
  Kilimanjaro: {
    on: 'Zulu',
    becomes: 'Mountains',
    at: [-3.07, 37.35],
    sitsOn: ['Mountains', 'Hills', 'Grassland', 'Plains'],
  },
  MountSinai: {
    on: 'Egyptian',
    becomes: 'Mountains',
    at: [28.54, 33.98],
    sitsOn: ['Mountains', 'Hills', 'Desert'],
  },
  MountKailash: {
    on: 'Indian',
    becomes: 'Mountains',
    at: [31.07, 81.31],
    sitsOn: ['Mountains', 'Hills', 'Tundra'],
  },
  SriPada: {
    becomes: 'Mountains',
    at: [6.81, 80.5],
    sitsOn: ['Mountains', 'Hills', 'Jungle', 'Forest'],
  },
};

const radians = (degrees) => (degrees * Math.PI) / 180,
  // The great-circle distance between two places, in degrees.
  between = ([lat1, lon1], [lat2, lon2]) =>
    (Math.acos(
      Math.min(
        1,
        Math.sin(radians(lat1)) * Math.sin(radians(lat2)) +
          Math.cos(radians(lat1)) *
            Math.cos(radians(lat2)) *
            Math.cos(radians(lon2 - lon1))
      )
    ) *
      180) /
    Math.PI;

// Solves the 3 x 3 system `a` x = `b`.
const solve = (a, b) => {
  const m = a.map((row, i) => [...row, b[i]]);

  for (let i = 0; i < 3; i++) {
    const pivot = m
      .slice(i)
      .reduce(
        (best, row, j) =>
          Math.abs(row[i]) > Math.abs(m[best][i]) ? i + j : best,
        i
      );

    [m[i], m[pivot]] = [m[pivot], m[i]];

    for (let j = 0; j < 3; j++) {
      if (j !== i) {
        const factor = m[j][i] / m[i][i];

        m[j] = m[j].map((value, k) => value - factor * m[i][k]);
      }
    }
  }

  return m.map((row, i) => row[3] / row[i]);
};

// Where `at` is on a map, from its `starts`: a least-squares fit of x and y each to latitude and longitude, weighted
//  to the starts nearest `at`. Longitude is unwrapped round `at`, and x round the nearest start, for the date line.
const where = (at, starts, width) => {
  const [nearest] = [...starts].sort(
      (a, b) =>
        between(at, capitals[a.civilization]) -
        between(at, capitals[b.civilization])
    ),
    points = starts.map(({ civilization, x, y }) => {
      const [lat, lon] = capitals[civilization];
      let dx = x - nearest.x;

      dx -= Math.round(dx / width) * width;

      return {
        lat,
        lon: lon - Math.round((lon - at[1]) / 360) * 360,
        x: nearest.x + dx,
        y,
        weight: 1 / (between(at, [lat, lon]) ** 2 + 25),
      };
    }),
    fit = (value) => {
      const a = [
          [0, 0, 0],
          [0, 0, 0],
          [0, 0, 0],
        ],
        b = [0, 0, 0];

      points.forEach((point) => {
        const row = [point.lat, point.lon, 1];

        row.forEach((r, i) => {
          row.forEach((c, j) => (a[i][j] += point.weight * r * c));
          b[i] += point.weight * r * value(point);
        });
      });

      const [byLat, byLon, constant] = solve(a, b);

      return byLat * at[0] + byLon * at[1] + constant;
    };

  return { x: fit((point) => point.x), y: fit((point) => point.y) };
};

const choose = (map) => {
  const { width, height, topology: topologyId, tiles, starts } = map,
    topology = createTopology(topologyId, width, height),
    at = (x, y) => tiles[y * width + x],
    // As the engine has it (`Tile#isLand()`): a River is land too.
    isLand = (tile) => tile.land,
    neighbours = (tile) =>
      topology
        .area(tile.x, tile.y, 1)
        .map(([x, y]) => at(x, y))
        .filter((other) => other !== tile),
    // Whether the squares of its kind around `tile` are still joined without it.
    keepsJoined = (tile) => {
      const same = neighbours(tile).filter(
        (other) => isLand(other) === isLand(tile)
      );

      if (same.length < 2) {
        return false;
      }

      const within = new Set(
        topology.area(tile.x, tile.y, 2).map(([x, y]) => at(x, y))
      );

      within.delete(tile);

      const reached = new Set([same[0]]),
        queue = [same[0]];

      while (queue.length > 0) {
        neighbours(queue.shift()).forEach((next) => {
          if (
            within.has(next) &&
            !reached.has(next) &&
            isLand(next) === isLand(tile)
          ) {
            reached.add(next);
            queue.push(next);
          }
        });
      }

      return same.every((other) => reached.has(other));
    };

  const chosen = {};

  // Each land square's land mass, a number.
  const masses = new Map();

  tiles.filter(isLand).forEach((tile) => {
    if (masses.has(tile)) {
      return;
    }

    const id = masses.size,
      queue = [tile];

    masses.set(tile, id);

    while (queue.length > 0) {
      neighbours(queue.pop()).forEach((next) => {
        if (isLand(next) && !masses.has(next)) {
          masses.set(next, id);
          queue.push(next);
        }
      });
    }
  });

  const massesOf = (tile) =>
    isLand(tile)
      ? [masses.get(tile)]
      : neighbours(tile)
          .filter(isLand)
          .map((other) => masses.get(other));

  Object.entries(wonders).forEach(
    ([wonder, { at: place, sitsOn, becomes, coast, on }]) => {
      const home = starts.find((start) => start.civilization === on),
        homeMass = home === undefined ? null : masses.get(at(home.x, home.y));

      const target = where(place, starts, width),
        x = ((Math.round(target.x) % width) + width) % width,
        y = Math.min(height - 1, Math.max(0, Math.round(target.y))),
        taken = Object.values(chosen).filter((square) => square !== undefined);

      const best = tiles
        .filter(
          (tile) =>
            // A wonder that becomes a terrain of its own may be put on any of its kind but the ice, as the Earth's
            //  square is: its terrain is a preference.
            (sitsOn.includes(tile.terrain) ||
              (becomes !== undefined &&
                isLand(tile) &&
                !['Arctic', 'Glacier'].includes(tile.terrain))) &&
            tile.y >= 2 &&
            tile.y < height - 2 &&
            (!coast || neighbours(tile).some(isLand)) &&
            keepsJoined(tile) &&
            (homeMass === null ||
              homeMass === undefined ||
              massesOf(tile).includes(homeMass)) &&
            starts.every(
              (start) =>
                topology.distance(start.x, start.y, tile.x, tile.y) >= 2
            ) &&
            taken.every(
              (other) =>
                topology.distance(other.x, other.y, tile.x, tile.y) >= 2
            )
        )
        .map((tile) => ({
          tile,
          // Nearest first; then the likeliest terrain; then a square with nothing else on it.
          score:
            topology.distance(x, y, tile.x, tile.y) +
            // Between squares as near, the one nearer the place itself.
            0.1 *
              Math.hypot(
                tile.x -
                  target.x -
                  Math.round((tile.x - target.x) / width) * width,
                tile.y - target.y
              ) +
            (sitsOn.includes(tile.terrain)
              ? sitsOn.indexOf(tile.terrain) * 0.25
              : 1.5) +
            (tile.features.length > 0 ? 0.5 : 0),
        }))
        .sort((a, b) => a.score - b.score)[0];

      chosen[wonder] = best && {
        x: best.tile.x,
        y: best.tile.y,
        terrain: best.tile.terrain,
        off: topology.distance(x, y, best.tile.x, best.tile.y),
        target: { x, y },
      };
    }
  );

  return chosen;
};

const directory = process.argv[2],
  key = ({ topology, generator, width, height }) =>
    topology === 'square'
      ? `${width}x${height}`
      : `${topology}/${generator}/${width}x${height}`,
  byWonder = {};

fs.readdirSync(directory)
  .filter((file) => file.endsWith('.json'))
  .sort()
  .forEach((file) => {
    const map = JSON.parse(fs.readFileSync(path.join(directory, file), 'utf8')),
      chosen = choose(map);

    Object.entries(chosen).forEach(([wonder, square]) => {
      byWonder[wonder] = byWonder[wonder] ?? {};
      byWonder[wonder][key(map)] = square;
    });
  });

process.stdout.write(`${JSON.stringify(byWonder, null, 2)}\n`);
