"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NaturalWonder = void 0;
const TerrainFeature_1 = __importDefault(require("@civ-clone/core-terrain-feature/TerrainFeature"));
/**
 * A natural wonder: a real place, standing on one square of the world, as Civilization V's are. It is a feature of the
 *  square's terrain, so a save and the maps carry it by its class's name as they do any other feature. A city can
 *  work it for what it gives. Nothing built stays on it, and global warming leaves it be. With the engine's guards
 *  (`CanEnter`, `StartTileAllowed`, given to `registerNaturalWonders`), no unit moves onto it and no player starts on
 *  it, so no unit changes its terrain.
 *
 * Each wonder is a class of its own (`MountFuji`), with a name nothing else in a game has.
 */
class NaturalWonder extends TerrainFeature_1.default {
}
exports.NaturalWonder = NaturalWonder;
exports.default = NaturalWonder;
//# sourceMappingURL=NaturalWonder.js.map