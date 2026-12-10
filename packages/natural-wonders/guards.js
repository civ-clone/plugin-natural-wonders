"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.guards = void 0;
const CanEnter_1 = __importDefault(require("@civ-clone/core-unit/Rules/CanEnter"));
const StartTileAllowed_1 = __importDefault(require("@civ-clone/core-world-generator/Rules/StartTileAllowed"));
/**
 * The engine's rules that keep units off a natural wonder's square and players from starting on one, each asked with
 *  "and": `CanEnter`, by every move, capture, landing and route, and `StartTileAllowed`, by every rule set's start
 *  picker. Each is registered as the class itself, as the engine asks.
 */
exports.guards = { entry: CanEnter_1.default, seat: StartTileAllowed_1.default };
exports.default = exports.guards;
//# sourceMappingURL=guards.js.map