import CanEnter from '@civ-clone/core-unit/Rules/CanEnter';
import { Guards } from '@civ-clone/core-natural-wonder/register';
import StartTileAllowed from '@civ-clone/core-world-generator/Rules/StartTileAllowed';

/**
 * The engine's rules that keep units off a natural wonder's square and players from starting on one, each asked with
 *  "and": `CanEnter`, by every move, capture, landing and route, and `StartTileAllowed`, by every rule set's start
 *  picker. Each is registered as the class itself, as the engine asks.
 */
export const guards: Guards = { entry: CanEnter, seat: StartTileAllowed };

export default guards;
