'use strict';
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.NaturalWonder = void 0;
const TerrainFeature_1 = __importDefault(
  require('@civ-clone/core-terrain-feature/TerrainFeature')
);
/**
 * A natural wonder: a real place, standing on one square of the world, as Civilization V's are. It is a feature of the
 *  square's terrain, so a save and the maps carry it by its class's name as they do any other feature. Nothing can
 *  stand on its square, change its terrain or build on it, and a city can work it for what it gives.
 *
 * Each wonder is a class of its own (`MountFuji`), with a name nothing else in a game has.
 */
class NaturalWonder extends TerrainFeature_1.default {}
exports.NaturalWonder = NaturalWonder;
exports.default = NaturalWonder;
//# sourceMappingURL=NaturalWonder.js.map
