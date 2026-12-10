import {
  NaturalWonderCandidateError,
  NaturalWonderCandidates,
} from '../Candidates';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import Mountains from '@civ-clone/base-terrain-mountains/Mountains';
import NaturalWonder from '../NaturalWonder';
import Ocean from '@civ-clone/base-terrain-ocean/Ocean';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import { expect } from 'chai';

class TestRock extends NaturalWonder {}
class TestReef extends NaturalWonder {}
class NotAWonder extends TerrainFeature {}

describe('NaturalWonderCandidates', (): void => {
  it('takes wonders with somewhere to stand', (): void => {
    const candidates = new NaturalWonderCandidates();

    candidates.register(
      {
        Wonder: TestRock,
        sitsOn: [Grassland],
        becomes: Mountains,
        earth: { '80x50': { x: 1, y: 2 } },
      },
      { Wonder: TestReef, sitsOn: [Ocean], coast: true, earth: {} }
    );

    expect(candidates.entries().map(({ Wonder }) => Wonder)).eql([
      TestRock,
      TestReef,
    ]);
    expect(candidates.get(TestReef)?.coast).true;
  });

  (
    [
      [
        'a class that is no wonder',
        { Wonder: NotAWonder, sitsOn: [Grassland], earth: {} },
      ],
      ['no terrain to sit on', { Wonder: TestRock, sitsOn: [], earth: {} }],
      [
        'land and water both',
        { Wonder: TestRock, sitsOn: [Grassland, Ocean], earth: {} },
      ],
      [
        'becoming the other kind',
        { Wonder: TestRock, sitsOn: [Ocean], becomes: Mountains, earth: {} },
      ],
      [
        'an Earth square that is none',
        {
          Wonder: TestRock,
          sitsOn: [Grassland],
          earth: { '80x50': { x: -1, y: 2 } },
        },
      ],
    ] as [string, any][]
  ).forEach(([what, candidate]) =>
    it(`refuses ${what}, and adds none of the rest`, (): void => {
      const candidates = new NaturalWonderCandidates();

      expect(() =>
        candidates.register(
          { Wonder: TestReef, sitsOn: [Ocean], earth: {} },
          candidate
        )
      ).throw(NaturalWonderCandidateError);
      expect(candidates.entries()).eql([]);
    })
  );

  it('refuses a second wonder of the same name', (): void => {
    const candidates = new NaturalWonderCandidates();

    candidates.register({ Wonder: TestRock, sitsOn: [Grassland], earth: {} });

    expect(() =>
      candidates.register({ Wonder: TestRock, sitsOn: [Grassland], earth: {} })
    ).throw(NaturalWonderCandidateError);
  });
});
