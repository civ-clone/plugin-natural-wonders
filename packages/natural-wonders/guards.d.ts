import { Guards } from '@civ-clone/core-natural-wonder/register';
/**
 * The engine's rules that keep units off a natural wonder's square and players from starting on one, once the engine
 *  has them: until then, none.
 *
 * TODO: the engine's entry rule (asked with "and" whether a unit may enter a square) and its start rule (asked with
 *  "and" whether a player may start on one), once published.
 */
export declare const guards: Guards;
export default guards;
