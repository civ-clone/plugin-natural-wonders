'use strict';
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.NaturalWonderDiscovered = void 0;
const Rule_1 = __importDefault(require('@civ-clone/core-rule/Rule'));
/**
 * A player has discovered a natural wonder, as the discovery records: processed once for each player and wonder, the
 *  first time they see its square. What it brings them (`NaturalWonderDiscovery#first()` says whether they were the
 *  first) is a rules package's.
 */
class NaturalWonderDiscovered extends Rule_1.default {}
exports.NaturalWonderDiscovered = NaturalWonderDiscovered;
exports.default = NaturalWonderDiscovered;
//# sourceMappingURL=NaturalWonderDiscovered.js.map
