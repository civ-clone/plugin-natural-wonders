"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.earthStartSquares = void 0;
const civ2_earth_generator_1 = require("@civ-clone/civ2-earth-generator");
const EarthStartSquares_1 = __importDefault(require("@civ-clone/core-natural-wonder/Rules/EarthStartSquares"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
/**
 * The start squares of civ2-earth-generator's Earth, on the staggered isometric grid, as Civilization II's rules find a
 *  player's (civ2-world's `pick-start-tile`): the map's own starts, then those by place. Any other world has none here.
 */
const earthStartSquares = (world) => {
    const map = world.topologyId() === 'staggered-iso' &&
        world.generatorId() === civ2_earth_generator_1.earthGeneratorId
        ? (0, civ2_earth_generator_1.findEarthMap)(world.width(), world.height())
        : null;
    return map === null
        ? []
        : (0, civ2_earth_generator_1.startTilesOn)(map).map(({ x, y }) => world.get(x, y));
};
exports.earthStartSquares = earthStartSquares;
/** Natural wonders on Civilization II's Earth in `game`: no wonder stands on or beside a square a civilization starts on. */
const register = (game) => {
    game.rules.register(new EarthStartSquares_1.default(new Effect_1.default((world) => (0, exports.earthStartSquares)(world))));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map