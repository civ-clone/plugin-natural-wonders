"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.earth = void 0;
/**
 * Where Mount Fuji stands on each of the Earth's maps, by its key (`earthKey`).
 *
 * Chosen by `tools/earthSquares.js` from the maps as the engine makes them: the square nearest the real place that the
 *  wonder could stand on, on the land it belongs to, at least 2 squares from anyone's start.
 *
 * None on the maps whose Japan is a single square, its start: there's no room for it there.
 */
exports.earth = {
    '80x50': { x: 73, y: 19 },
    '104x65': { x: 94, y: 21 },
    '128x80': { x: 115, y: 29 },
    'hex-odd-r/earth/66x42': { x: 59, y: 13 },
    'hex-odd-r/earth/104x64': { x: 94, y: 21 },
    'hex-odd-r/earth/128x80': { x: 115, y: 28 },
    'hex-odd-r/earth-civ5/56x36': { x: 47, y: 10 },
    'hex-odd-r/earth-civ5/80x52': { x: 67, y: 16 },
    'hex-odd-r/earth-civ5/104x64': { x: 88, y: 20 },
    'hex-odd-r/earth-civ5/128x80': { x: 110, y: 28 },
    'staggered-iso/earth/50x80': { x: 45, y: 26 },
    'staggered-iso/earth/75x120': { x: 67, y: 55 },
};
exports.default = exports.earth;
//# sourceMappingURL=earth.js.map