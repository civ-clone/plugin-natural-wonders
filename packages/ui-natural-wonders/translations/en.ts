import {
  FIRST_FINDER_GOLD,
  FIRST_FINDER_HAPPINESS,
  LATER_FINDER_GOLD,
} from '@civ-clone/natural-wonders/numbers';
import i18next from 'i18next';
import yieldMark from '@civ-clone/ui-protocol/yieldMark';

i18next.addResources('en', 'addon', {
  'natural-wonders.name': 'Natural wonders',
  'natural-wonders.description':
    'A few of the world’s natural wonders stand on tiles of their own: no unit can enter one, a city can work one, and the first to find each is rewarded.',
});

// Their names where a tile's features are named: the map's tooltip.
i18next.addResources('en', 'world', {
  'Feature.MountFuji.name': 'Mount Fuji',
  'Feature.GreatBarrierReef.name': 'Great Barrier Reef',
  'Feature.OldFaithful.name': 'Old Faithful',
  'Feature.Uluru.name': 'Uluru',
  'Feature.Krakatoa.name': 'Krakatoa',
  'Feature.Kilimanjaro.name': 'Kilimanjaro',
  'Feature.MountSinai.name': 'Mount Sinai',
  'Feature.MountKailash.name': 'Mount Kailash',
  'Feature.SriPada.name': 'Sri Pada',
});

i18next.addResources('en', 'default', {
  // The happy citizens a first discovery brings each city, by how many: in the Civilopedia's text and the notice.
  'NaturalWonder.happyCitizens_one': 'one more happy citizen',
  'NaturalWonder.happyCitizens_other': '{{count, number}} more happy citizens',
  'Civilopedia.section.naturalWonder': 'Natural Wonders',
  'Civilopedia.kind.naturalWonder': 'Natural Wonder',
  'Civilopedia.name.NaturalWonderDiscovery': 'Natural wonders',
  'Civilopedia.text.NaturalWonderDiscovery': `A natural wonder stands on a tile of its own, which no unit can enter and no player starts on, and which nothing can be built on. A city can work it, for its terrain’s yields and the wonder’s own. You discover one the first time you see its tile: from one of your units or cities, or on a map another player shares with you. The first time you are the first in the world to discover one, every one of your cities, now and to come, has $t(NaturalWonder.happyCitizens, { "count": ${FIRST_FINDER_HAPPINESS} }), for good. Each wonder you are first to discover after that brings ${FIRST_FINDER_GOLD} ${yieldMark(
    'Gold'
  )}gold, and each one someone else found before you brings ${LATER_FINDER_GOLD}.`,
  'Civilopedia.name.MountFuji': 'Mount Fuji',
  'Civilopedia.text.MountFuji':
    'Japan’s highest mountain, a volcano of almost perfect symmetry, has been climbed by pilgrims for centuries and painted by its artists for as long.',
  'Civilopedia.name.GreatBarrierReef': 'Great Barrier Reef',
  'Civilopedia.text.GreatBarrierReef':
    'The largest coral reef system in the world stretches along the north-east coast of Australia: thousands of reefs and islands, teeming with life. It stands on an ocean tile beside the coast.',
  'Civilopedia.name.OldFaithful': 'Old Faithful',
  'Civilopedia.text.OldFaithful':
    'A geyser in Yellowstone, in the west of North America, named for how regularly it throws its column of boiling water high into the air.',
  'Civilopedia.name.Uluru': 'Uluru',
  'Civilopedia.text.Uluru':
    'A great monolith of red sandstone rising from the plains of central Australia, sacred to the Aṉangu, the people of its land.',
  'Civilopedia.name.Krakatoa': 'Krakatoa',
  'Civilopedia.text.Krakatoa':
    'A volcanic island in the strait between Java and Sumatra, whose eruption in 1883 was heard thousands of kilometres away. It stands on an ocean tile beside the coast.',
  'Civilopedia.name.Kilimanjaro': 'Kilimanjaro',
  'Civilopedia.text.Kilimanjaro':
    'Africa’s highest mountain, a broad, snow-capped volcano rising alone from the plains of East Africa.',
  'Civilopedia.name.MountSinai': 'Mount Sinai',
  'Civilopedia.text.MountSinai':
    'A granite peak in the south of the Sinai peninsula, held to be where the law was given to Moses. It is in a game only with Religion.',
  'Civilopedia.name.MountKailash': 'Mount Kailash',
  'Civilopedia.text.MountKailash': `A peak in western Tibet, sacred to four faiths, which pilgrims walk around but none climbs. It is in a game only with Religion. A city working its tile gets 4 ${yieldMark(
    'Luxuries'
  )}luxuries, besides its ${yieldMark('Faith')}faith.`,
  'Civilopedia.name.SriPada': 'Sri Pada',
  'Civilopedia.text.SriPada': `A steep peak in Sri Lanka, also called Adam’s Peak, with a footprint-shaped hollow at its summit that four faiths revere. It is in a game only with Religion. A city working its tile gets 4 ${yieldMark(
    'Luxuries'
  )}luxuries, besides its ${yieldMark('Food')}food and ${yieldMark(
    'Faith'
  )}faith.`,
});

// What a player is told when they discover one, naming what it brought.
i18next.addResources('en', 'notification', {
  'NaturalWonder.discovered.happiness.title': 'A natural wonder',
  'NaturalWonder.discovered.happiness.body':
    'We are the first in the world to discover $t(Civilopedia.name.{{wonder}}, { "defaultValue": "{{wonder}}", "ns": "default" }). Word of it lifts our people’s spirits: every one of our cities has $t(NaturalWonder.happyCitizens, { "count": {{happiness}}, "ns": "default" }), for good.',
  'NaturalWonder.discovered.first.title': 'A natural wonder',
  'NaturalWonder.discovered.first.body': `We are the first in the world to discover $t(Civilopedia.name.{{wonder}}, { "defaultValue": "{{wonder}}", "ns": "default" }). Travellers pay to see it: {{gold, number}} ${yieldMark(
    'Gold'
  )}gold for our treasury.`,
  'NaturalWonder.discovered.later.title': 'A natural wonder',
  'NaturalWonder.discovered.later.body': `We have discovered $t(Civilopedia.name.{{wonder}}, { "defaultValue": "{{wonder}}", "ns": "default" }), which others found before us. Travellers pay to see it: {{gold, number}} ${yieldMark(
    'Gold'
  )}gold for our treasury.`,
});
