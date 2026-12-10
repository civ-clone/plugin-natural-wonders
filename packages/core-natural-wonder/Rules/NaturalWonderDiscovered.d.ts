import NaturalWonderDiscovery from '../Discovery';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * A player has discovered a natural wonder, as the discovery records: processed once for each player and wonder, the
 *  first time they see its square. What it brings them (`NaturalWonderDiscovery#first()` says whether they were the
 *  first) is a rules package's.
 */
export declare class NaturalWonderDiscovered extends Rule<[
    NaturalWonderDiscovery
], void> {
}
export default NaturalWonderDiscovered;
