"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.earthStartSquares = void 0;
const EarthStartTileRegistry_1 = require("@civ-clone/civ1-earth-generator/EarthStartTileRegistry");
const EarthStartSquares_1 = __importDefault(require("@civ-clone/core-natural-wonder/Rules/EarthStartSquares"));
const EarthStartTile_1 = __importDefault(require("@civ-clone/civ1-earth-generator/EarthStartTile"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const EarthMap_1 = require("@civ-clone/civ1-earth-generator/EarthMap");
/**
 * The start squares of civ1-earth-generator's Earths, square and hexagonal, as Civilization's rules find a player's
 *  (civ1-world's `pick-start-tile`): every civilization's registered start on the map, then those by place. A start of
 *  the kind that knows only the square map's is that map's alone. Any other world, Civilization II's Earth included,
 *  has none here.
 *
 * The starts by place are searched for on the world's land, so they're worked out when the wonders are placed, at
 *  `Shaped`, and `EarthStartTileRegistry` keeps them for the world from then on. A `Shaped` rule registered after the
 *  add-on's that changed the land would leave them as they were before it. None does.
 */
const earthStartSquares = (world, earthStartTileRegistry = EarthStartTileRegistry_1.instance) => {
    if (world.topologyId() === 'staggered-iso' ||
        !(0, EarthMap_1.isEarthGeneratorId)(world.generatorId())) {
        return [];
    }
    return earthStartTileRegistry
        .entries()
        .map((startTile) => {
        if (startTile instanceof EarthStartTile_1.default) {
            return startTile.startTileForMapOrNull(world);
        }
        if (world.topologyId() !== 'square') {
            return null;
        }
        try {
            return startTile.startTileForMap(world);
        }
        catch (e) {
            return null;
        }
    })
        .filter((tile) => tile !== null);
};
exports.earthStartSquares = earthStartSquares;
/**
 * Natural wonders on Civilization's Earth in `game`: no wonder stands on or beside a square a civilization starts on,
 *  as `game`'s own start tiles have them where it has its own (civ1-game's `earthStartTiles`), or else the shared ones.
 */
const register = (game, earthStartTileRegistry) => {
    var _a;
    if (earthStartTileRegistry === void 0) { earthStartTileRegistry = (_a = game.earthStartTiles) !== null && _a !== void 0 ? _a : EarthStartTileRegistry_1.instance; }
    game.rules.register(new EarthStartSquares_1.default(new Effect_1.default((world) => (0, exports.earthStartSquares)(world, earthStartTileRegistry))));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map