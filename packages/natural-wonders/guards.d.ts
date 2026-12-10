import { Guards } from '@civ-clone/core-natural-wonder/register';
/**
 * The engine's rules that keep units off a natural wonder's square and players from starting on one, each asked with
 *  "and": `CanEnter`, by every move, capture, landing and route, and `StartTileAllowed`, by every rule set's start
 *  picker. Each is registered as the class itself, as the engine asks.
 */
export declare const guards: Guards;
export default guards;
