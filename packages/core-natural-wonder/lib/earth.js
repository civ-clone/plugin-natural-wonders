"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.earthKey = exports.earthGeneratorIds = void 0;
/**
 * The ids a world on one of the Earths records (`World#generatorId()`): civ1-earth-generator's Earth and Civilization
 *  V's, and civ2-earth-generator's Earth. Named here rather than imported, so the add-on depends on neither generator
 *  and is offered whatever rules a game has.
 */
exports.earthGeneratorIds = Object.freeze([
    'earth',
    'earth-civ5',
]);
/**
 * The key of the Earth's map `world` is, as `EarthStartTile` keys its start squares (`earthMapKey`): its size on the
 *  square grid (`'80x50'`), and the grid, the Earth and the size on another (`'hex-odd-r/earth-civ5/80x52'`,
 *  `'staggered-iso/earth/50x80'`). `null` for a world that isn't on one of the Earths.
 */
const earthKey = (world) => {
    const generatorId = world.generatorId(), size = `${world.width()}x${world.height()}`;
    if (generatorId === null || !exports.earthGeneratorIds.includes(generatorId)) {
        return null;
    }
    return world.topologyId() === 'square'
        ? size
        : `${world.topologyId()}/${generatorId}/${size}`;
};
exports.earthKey = earthKey;
exports.default = exports.earthKey;
//# sourceMappingURL=earth.js.map