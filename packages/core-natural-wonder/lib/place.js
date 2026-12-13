"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.placeNaturalWonders = exports.putOn = exports.fits = exports.keepsNeighboursJoined = exports.wonderCount = void 0;
const numbers_1 = require("../numbers");
const Candidates_1 = require("../Candidates");
const realPlaces_1 = __importDefault(require("./realPlaces"));
const naturalWonderOn_1 = __importDefault(require("./naturalWonderOn"));
/** How many natural wonders a world with `land` squares of land is given at random. */
const wonderCount = (land) => Math.max(numbers_1.FEWEST_WONDERS, Math.min(numbers_1.MOST_WONDERS, Math.round(land / numbers_1.LAND_PER_WONDER)));
exports.wonderCount = wonderCount;
const sameKind = (a, b) => a.isLand() ? b.isLand() : a.isWater() ? b.isWater() : false;
/**
 * Whether the squares of `tile`'s own kind around it stay joined to each other without it, through the squares within
 *  two of it: a wonder nobody can pass mustn't cut a strip of land, or a strait, in two.
 */
const keepsNeighboursJoined = (tile) => {
    const neighbours = tile
        .getNeighbours()
        .filter((neighbour) => sameKind(tile, neighbour));
    if (neighbours.length < 2) {
        return false;
    }
    const area = new Set(tile
        .getSurroundingArea(2)
        .entries()
        .filter((other) => other !== tile && sameKind(tile, other))), reached = new Set([neighbours[0]]), queue = [neighbours[0]];
    while (queue.length > 0) {
        queue
            .shift()
            .getNeighbours()
            .filter((next) => area.has(next) && !reached.has(next))
            .forEach((next) => {
            reached.add(next);
            queue.push(next);
        });
    }
    return neighbours.every((neighbour) => reached.has(neighbour));
};
exports.keepsNeighboursJoined = keepsNeighboursJoined;
/** Whether `candidate` could stand on `tile` at random: its terrain, its coast, and nothing else on it. */
const fits = (candidate, tile, terrainFeatures) => candidate.sitsOn.some((TerrainType) => tile.terrain() instanceof TerrainType) &&
    tile.y() >= numbers_1.POLE_ROWS &&
    tile.y() < tile.map().height() - numbers_1.POLE_ROWS &&
    terrainFeatures.getByTerrain(tile.terrain()).length === 0 &&
    (candidate.coast !== true ||
        tile.getNeighbours().some((neighbour) => !sameKind(tile, neighbour))) &&
    (0, exports.keepsNeighboursJoined)(tile);
exports.fits = fits;
/**
 * Puts `candidate`'s wonder on `tile`: the square is given the terrain it `becomes` first, if it has another, then
 *  whatever features it has are taken off (a special resource has no place on a wonder) and the wonder is put on its
 *  terrain. `false`, changing nothing, where the square is of the other kind, land or water, from the wonder's.
 */
const putOn = (candidate, tile, terrainFeatures, rules) => {
    // The kind of the wonder's terrains (`NaturalWonderCandidates` checks they're all one), against the square's.
    const kind = (0, Candidates_1.domainOf)(candidate.sitsOn[0]);
    if (kind === null ||
        (kind === 'land' && !tile.isLand()) ||
        (kind === 'water' && !tile.isWater())) {
        return false;
    }
    // What was on the square before it changes: features stay with the terrain they were on (`TerrainChanged`), which
    //  no square would have.
    const before = terrainFeatures.getByTerrain(tile.terrain());
    if (candidate.becomes !== undefined &&
        !(tile.terrain() instanceof candidate.becomes)) {
        tile.setTerrain(new candidate.becomes(rules));
    }
    const features = [
        ...new Set([...before, ...terrainFeatures.getByTerrain(tile.terrain())]),
    ];
    if (features.length > 0) {
        terrainFeatures.unregister(...features);
    }
    terrainFeatures.register(new candidate.Wonder(tile.terrain()));
    tile.clearYieldCache(null);
    return true;
};
exports.putOn = putOn;
const shuffled = (items, randomNumberGenerator) => {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(randomNumberGenerator() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
};
/**
 * Gives `world` its natural wonders from `candidates`, and says where each went.
 *
 * On a map of the Earth (`places.locate` knows it), each candidate goes to the square nearest its real place
 *  (`places.nearest`) that suits it: of its kind, land, or the sea beside the land for one on water (or the open sea,
 *  where there's no coast that near), with no wonder on it, not cutting its land or sea in two
 *  (`keepsNeighboursJoined`). One with no such square is left out, and no other is placed: the Earth is the real one.
 *  The real place decides, so what `fits` asks of a tile at random isn't asked here: the tile's terrain (`sitsOn`;
 *  a wonder that `becomes` a terrain is given it), the rows at the poles (`POLE_ROWS`; no real place is near one),
 *  or, for a wonder on land, a coast.
 *  Elsewhere, `wonderCount` of them, chosen at random, each on a square it fits (`fits`), at random, at least
 *  `WONDER_DISTANCE` from the others. A candidate no square fits is passed over for the next. Every choice is
 *  `randomNumberGenerator`'s, so a world made from the same seed has the same wonders in the same places.
 *
 * Either way, no wonder stands on or beside a square the map fixes for a player to start on (`places.startSquares`).
 */
const placeNaturalWonders = ({ world, candidates, terrainFeatures, rules, randomNumberGenerator, places = realPlaces_1.default, }) => {
    const placed = [], starts = places.startSquares(rules, world), clearOfStarts = (tile) => starts.every((start) => start.distanceFrom(tile) >= 2), onEarth = candidates.some(({ at }) => places.locate(rules, world, at) !== null);
    if (onEarth) {
        candidates.forEach((candidate) => {
            var _a;
            const suits = (kind) => (tile) => kind(tile) &&
                clearOfStarts(tile) &&
                (0, naturalWonderOn_1.default)(tile, terrainFeatures) === null &&
                (0, exports.keepsNeighboursJoined)(tile), onWater = (0, Candidates_1.domainOf)(candidate.sitsOn[0]) === 'water', tile = onWater
                ? (_a = places.nearest(rules, world, candidate.at, suits((tile) => tile.isWater() &&
                    tile.getNeighbours().some((neighbour) => neighbour.isLand())))) !== null && _a !== void 0 ? _a : places.nearest(rules, world, candidate.at, suits((tile) => tile.isWater()))
                : places.nearest(rules, world, candidate.at, suits((tile) => tile.isLand()));
            if (tile !== null && (0, exports.putOn)(candidate, tile, terrainFeatures, rules)) {
                placed.push({ Wonder: candidate.Wonder, tile });
            }
        });
        return placed;
    }
    const tiles = world.tiles(), count = (0, exports.wonderCount)(tiles.filter((tile) => tile.isLand()).length);
    for (const candidate of shuffled(candidates, randomNumberGenerator)) {
        if (placed.length >= count) {
            break;
        }
        const sites = tiles.filter((tile) => (0, exports.fits)(candidate, tile, terrainFeatures) &&
            clearOfStarts(tile) &&
            placed.every(({ tile: other }) => tile.distanceFrom(other) >= numbers_1.WONDER_DISTANCE));
        if (sites.length === 0) {
            continue;
        }
        const tile = sites[Math.floor(randomNumberGenerator() * sites.length)];
        if ((0, exports.putOn)(candidate, tile, terrainFeatures, rules)) {
            placed.push({ Wonder: candidate.Wonder, tile });
        }
    }
    return placed;
};
exports.placeNaturalWonders = placeNaturalWonders;
exports.default = exports.placeNaturalWonders;
//# sourceMappingURL=place.js.map