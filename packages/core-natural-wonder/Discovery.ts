import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import NaturalWonder from './NaturalWonder';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** A player's discovery of a natural wonder: which, by whom, on which turn, and whether they were the first to. */
export class NaturalWonderDiscovery extends DataObject {
  private _first: boolean;
  private _player: Player;
  private _turn: number;
  private _wonder: NaturalWonder;

  constructor(
    wonder: NaturalWonder,
    player: Player,
    turn: number,
    first: boolean
  ) {
    super();

    this._wonder = wonder;
    this._player = player;
    this._turn = turn;
    this._first = first;

    this.addKey('first', 'player', 'turn', 'wonder');
  }

  first(): boolean {
    return this._first;
  }

  player(): Player {
    return this._player;
  }

  turn(): number {
    return this._turn;
  }

  wonder(): NaturalWonder {
    return this._wonder;
  }
}

/** The natural wonders discovered in a game, one record for each wonder a player has discovered. */
export class NaturalWonderDiscoveryRegistry extends EntityRegistry<NaturalWonderDiscovery> {
  constructor() {
    super(NaturalWonderDiscovery);
  }

  /** `player`'s discovery of `wonder`, or `null`. */
  by(wonder: NaturalWonder, player: Player): NaturalWonderDiscovery | null {
    return (
      this.entries().find(
        (discovery) =>
          discovery.wonder() === wonder && discovery.player() === player
      ) ?? null
    );
  }

  /** The discoveries of `wonder`, first first. */
  of(wonder: NaturalWonder): NaturalWonderDiscovery[] {
    return this.entries().filter((discovery) => discovery.wonder() === wonder);
  }
}

/** The natural wonders discovered in a game, saved with it. */
export const naturalWonderDiscoveries = defineExtension(
  'core-natural-wonder:discoveries',
  {
    create: () => new NaturalWonderDiscoveryRegistry(),
    disposition: 'state',
  }
);

export default NaturalWonderDiscovery;
