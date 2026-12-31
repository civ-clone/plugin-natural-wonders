"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.yields = exports.candidate = exports.GreatBarrierReef = void 0;
const register_1 = require("@civ-clone/core-natural-wonder/register");
const Food_1 = __importDefault(require("@civ-clone/base-terrain-yield-food/Food"));
const Production_1 = __importDefault(require("@civ-clone/base-terrain-yield-production/Production"));
const Trade_1 = __importDefault(require("@civ-clone/base-terrain-yield-trade/Trade"));
const GreatBarrierReef_1 = __importDefault(require("./GreatBarrierReef"));
exports.GreatBarrierReef = GreatBarrierReef_1.default;
const Types_1 = require("@civ-clone/core-terrain/Types");
/** Where the Great Barrier Reef may stand: a reef off Queensland. */
exports.candidate = {
    Wonder: GreatBarrierReef_1.default,
    // Whatever the rules call the sea beside the land.
    sitsOn: [Types_1.Water],
    coast: true,
    at: { latitude: -18.2871, longitude: 147.6992 },
};
/**
 * What its square gives a city working it, on top of its terrain's. Civilization V's (Brave New World): 2 food, 1 production, 1 gold, 2 science.
 *  Its gold and its science are both trade here, as trade is what pays for both.
 */
exports.yields = [
    [Food_1.default, 2],
    [Production_1.default, 1],
    [Trade_1.default, 3],
];
/** The Great Barrier Reef in `game`: a candidate for its world, and what its square gives. */
const register = (game) => (0, register_1.registerNaturalWonder)(game, 'base-natural-wonder-greatbarrierreef', exports.candidate, exports.yields);
exports.register = register;
exports.default = exports.register;
//# sourceMappingURL=index.js.map