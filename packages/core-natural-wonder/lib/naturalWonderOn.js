'use strict';
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.naturalWonderOn = void 0;
const NaturalWonder_1 = __importDefault(require('../NaturalWonder'));
/** The natural wonder on `tile`, or `null`. */
const naturalWonderOn = (tile, terrainFeatures) => {
  var _a;
  return (_a = terrainFeatures
    .getByTerrain(tile.terrain())
    .find((feature) => feature instanceof NaturalWonder_1.default)) !== null &&
    _a !== void 0
    ? _a
    : null;
};
exports.naturalWonderOn = naturalWonderOn;
exports.default = exports.naturalWonderOn;
//# sourceMappingURL=naturalWonderOn.js.map
