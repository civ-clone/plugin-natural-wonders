"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EarthStartSquares = void 0;
const Rule_1 = __importDefault(require("@civ-clone/core-rule/Rule"));
/**
 * The squares `world`'s map of the Earth fixes for players to start on, before anyone is seated: each package
 *  that knows a set's Earth answers for its own maps, and `[]` for any other world. No natural wonder stands on or
 *  beside one (`placeNaturalWonders`), so a civilization starts where its map says. Ask with `realPlaces.startSquares`.
 */
class EarthStartSquares extends Rule_1.default {
}
exports.EarthStartSquares = EarthStartSquares;
exports.default = EarthStartSquares;
//# sourceMappingURL=EarthStartSquares.js.map