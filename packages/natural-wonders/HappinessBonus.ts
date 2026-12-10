import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import NaturalWonder from '@civ-clone/core-natural-wonder/NaturalWonder';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** A player's happiness for being the first to discover a natural wonder: which wonder brought it, and on which turn. */
export class NaturalWonderHappinessBonus extends DataObject {
  private _player: Player;
  private _turn: number;
  private _wonder: NaturalWonder;

  constructor(player: Player, wonder: NaturalWonder, turn: number) {
    super();

    this._player = player;
    this._wonder = wonder;
    this._turn = turn;

    this.addKey('player', 'turn', 'wonder');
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

/** The players who have had their happiness for a first discovery: each once. */
export class NaturalWonderHappinessBonusRegistry extends EntityRegistry<NaturalWonderHappinessBonus> {
  constructor() {
    super(NaturalWonderHappinessBonus);
  }

  /** `player`'s bonus, or `null` if they haven't had it. */
  byPlayer(player: Player): NaturalWonderHappinessBonus | null {
    return this.entries().find((bonus) => bonus.player() === player) ?? null;
  }
}

/** Who has had their happiness for a first discovery, saved with the game. */
export const happinessBonuses = defineExtension(
  'natural-wonders:happiness-bonuses',
  {
    create: () => new NaturalWonderHappinessBonusRegistry(),
    disposition: 'state',
  }
);

export default NaturalWonderHappinessBonus;
