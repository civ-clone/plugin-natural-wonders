"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.realPlaces = exports.REAL_PLACE_REACH = void 0;
const earthLocation_1 = require("@civ-clone/core-world-generator/lib/earthLocation");
const EarthStartSquares_1 = __importDefault(require("../Rules/EarthStartSquares"));
/** How far from a real place a wonder's square may be, in steps on the world's grid, as the Earth maps are drawn by hand. */
exports.REAL_PLACE_REACH = 3;
exports.realPlaces = {
    locate: (rules, world, { latitude, longitude }) => (0, earthLocation_1.locateOnEarth)(world, latitude, longitude, rules),
    nearest: (rules, world, { latitude, longitude }, matches) => (0, earthLocation_1.nearestOnEarth)(world, latitude, longitude, { matches, radius: exports.REAL_PLACE_REACH }, rules),
    startSquares: (rules, world) => [
        ...new Set(rules
            .process(EarthStartSquares_1.default, world)
            .flat()
            .filter((tile) => world.includes(tile))),
    ],
};
exports.default = exports.realPlaces;
//# sourceMappingURL=realPlaces.js.map