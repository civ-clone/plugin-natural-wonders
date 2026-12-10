"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const base_natural_wonder_greatbarrierreef_1 = __importDefault(require("@civ-clone/base-natural-wonder-greatbarrierreef"));
const base_natural_wonder_kilimanjaro_1 = __importDefault(require("@civ-clone/base-natural-wonder-kilimanjaro"));
const base_natural_wonder_krakatoa_1 = __importDefault(require("@civ-clone/base-natural-wonder-krakatoa"));
const base_natural_wonder_mountfuji_1 = __importDefault(require("@civ-clone/base-natural-wonder-mountfuji"));
const register_1 = require("@civ-clone/core-natural-wonder/register");
const base_natural_wonder_oldfaithful_1 = __importDefault(require("@civ-clone/base-natural-wonder-oldfaithful"));
const base_natural_wonder_uluru_1 = __importDefault(require("@civ-clone/base-natural-wonder-uluru"));
const guards_1 = __importDefault(require("./guards"));
const registerDiscovery_1 = __importDefault(require("./registerDiscovery"));
/**
 * Natural wonders in `game`: the world is given them as it is made, from Mount Fuji, the Great Barrier Reef, Old
 *  Faithful, Uluru, Krakatoa and Mount Kilimanjaro, in that order of candidates. A glue package adds more where
 *  another add-on is in the game too (Religion's three, `natural-wonders-religion`). A player who discovers one gains
 *  happiness or gold (`registerDiscovery`).
 */
const register = (game) => {
    (0, register_1.registerNaturalWonders)(game, guards_1.default);
    (0, registerDiscovery_1.default)(game);
    [
        base_natural_wonder_mountfuji_1.default,
        base_natural_wonder_greatbarrierreef_1.default,
        base_natural_wonder_oldfaithful_1.default,
        base_natural_wonder_uluru_1.default,
        base_natural_wonder_krakatoa_1.default,
        base_natural_wonder_kilimanjaro_1.default,
    ].forEach((registerWonder) => registerWonder(game));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map