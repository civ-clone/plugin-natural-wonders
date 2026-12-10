"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerDiscovery = exports.finderGold = exports.DISCOVERED_EVENT = void 0;
const numbers_1 = require("./numbers");
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Gold_1 = __importDefault(require("@civ-clone/base-city-yield-gold/Gold"));
const NaturalWonderDiscovered_1 = __importDefault(require("@civ-clone/core-natural-wonder/Rules/NaturalWonderDiscovered"));
/** The event a discovery is told by, with the discovery and the gold it brought: the UI package's notice. */
exports.DISCOVERED_EVENT = 'natural-wonders:discovered';
/** The gold `discovery` brings its player. */
const finderGold = (discovery) => discovery.first() ? numbers_1.FIRST_FINDER_GOLD : numbers_1.LATER_FINDER_GOLD;
exports.finderGold = finderGold;
/**
 * A player who discovers a natural wonder in `game` gains its finder's gold (`finderGold`), in their treasury, and
 *  the discovery is told (`DISCOVERED_EVENT`). A player with no gold treasury (a rule set without one) gains nothing,
 *  and is still told.
 */
const registerDiscovery = (game) => {
    game.rules.register(new NaturalWonderDiscovered_1.default('natural-wonders:natural-wonder/discovered/finder-gold', new Effect_1.default((discovery) => {
        let gold = 0;
        try {
            game.playerTreasuries
                .getByPlayerAndType(discovery.player(), Gold_1.default)
                .add((0, exports.finderGold)(discovery));
            gold = (0, exports.finderGold)(discovery);
        }
        catch (error) {
            // No gold treasury: nothing to add to.
        }
        game.engine.emit(exports.DISCOVERED_EVENT, discovery, gold);
    })));
};
exports.registerDiscovery = registerDiscovery;
exports.default = exports.registerDiscovery;
//# sourceMappingURL=registerDiscovery.js.map