import {
  DISCOVERED_EVENT,
  DiscoveryBonus,
} from '@civ-clone/natural-wonders/registerDiscovery';
import NaturalWonderDiscovery from '@civ-clone/core-natural-wonder/Discovery';
import Notification from '@civ-clone/ui-protocol/Notification';
import { candidatesOf } from '@civ-clone/core-natural-wonder/Candidates';
import {
  Contribution,
  contribute,
} from '@civ-clone/ui-worker-client/contributions';

// What a notice's handler is given first: the player it's for, and what it may read of the game.
type NotificationContext = Parameters<
  NonNullable<Contribution['notifications']>[number][1]
>[0];

/**
 * What a player is told when they discover a natural wonder, naming the bonus it brought: the happiness, for the first
 *  wonder they find before anyone else; otherwise the gold, for being first again or for finding one someone else
 *  found first. Only the player who found it is told.
 */
export const discovered = (
  ctx: NotificationContext,
  discovery: NaturalWonderDiscovery,
  bonus: DiscoveryBonus
): Notification | null => {
  // A discovery that brought nothing (a player with no treasury, as the barbarians are) isn't told of.
  if (
    !ctx.view.owns(discovery.player()) ||
    (bonus.bonus === 'gold' && bonus.gold === 0)
  ) {
    return null;
  }

  const wonder = discovery.wonder().constructor.name;

  return bonus.bonus === 'happiness'
    ? new Notification(
        'NaturalWonder.discovered.happiness',
        { wonder, happiness: bonus.happiness },
        true
      )
    : new Notification(
        discovery.first()
          ? 'NaturalWonder.discovered.first'
          : 'NaturalWonder.discovered.later',
        { wonder, gold: bonus.gold },
        true
      );
};

// Natural wonders' worker part, loaded in a game that has them:
//  - a player who discovers one is told so, and what it brought them;
//  - each wonder in the game has its page in the Civilopedia, under Natural Wonders, linked to a page on what they
//    are and what discovering one brings (`NaturalWonderDiscovery`, whose happiness the rules describe).
contribute('@civ-clone/ui-natural-wonders', {
  notifications: [[DISCOVERED_EVENT, discovered]],
  civilopedia: (game) => {
    const wonders = candidatesOf(game)
      .entries()
      .map(({ Wonder }) => Wonder);

    return [
      {
        Item: NaturalWonderDiscovery,
        kind: 'concept',
        links: wonders,
      },
      ...wonders.map((Wonder) => ({
        Item: Wonder,
        kind: 'naturalWonder',
        links: [NaturalWonderDiscovery],
      })),
    ];
  },
});
