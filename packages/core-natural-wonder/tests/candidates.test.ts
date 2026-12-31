import {
  NaturalWonderCandidateError,
  NaturalWonderCandidates,
} from '../Candidates';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import { Land, Water } from '@civ-clone/core-terrain/Types';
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
        at: { latitude: 35.36, longitude: 138.73 },
      },
      {
        Wonder: TestReef,
        sitsOn: [Ocean],
        coast: true,
        at: { latitude: 0, longitude: 0 },
      }
    );

    expect(candidates.entries().map(({ Wonder }) => Wonder)).eql([
      TestRock,
      TestReef,
    ]);
    expect(candidates.get(TestReef)?.coast).true;
  });

  it('takes one that sits on any land, or any water', (): void => {
    const candidates = new NaturalWonderCandidates(),
      at = { latitude: 0, longitude: 0 };

    candidates.register(
      { Wonder: TestRock, sitsOn: [Land], becomes: Mountains, at },
      { Wonder: TestReef, sitsOn: [Water], at }
    );

    expect(candidates.entries().length).eql(2);
    expect(() =>
      new NaturalWonderCandidates().register({
        Wonder: TestReef,
        sitsOn: [Water],
        becomes: Mountains,
        at,
      })
    ).throw(NaturalWonderCandidateError);
  });

  (
    [
      [
        'a class that is no wonder',
        {
          Wonder: NotAWonder,
          sitsOn: [Grassland],
          at: { latitude: 0, longitude: 0 },
        },
      ],
      [
        'no terrain to sit on',
        { Wonder: TestRock, sitsOn: [], at: { latitude: 0, longitude: 0 } },
      ],
      [
        'land and water both',
        {
          Wonder: TestRock,
          sitsOn: [Grassland, Ocean],
          at: { latitude: 0, longitude: 0 },
        },
      ],
      [
        'becoming the other kind',
        {
          Wonder: TestRock,
          sitsOn: [Ocean],
          becomes: Mountains,
          at: { latitude: 0, longitude: 0 },
        },
      ],
      [
        'a real place that is none',
        {
          Wonder: TestRock,
          sitsOn: [Grassland],
          at: { latitude: 95, longitude: 0 },
        },
      ],
    ] as [string, any][]
  ).forEach(([what, candidate]) =>
    it(`refuses ${what}, and adds none of the rest`, (): void => {
      const candidates = new NaturalWonderCandidates();

      expect(() =>
        candidates.register(
          {
            Wonder: TestReef,
            sitsOn: [Ocean],
            at: { latitude: 0, longitude: 0 },
          },
          candidate
        )
      ).throw(NaturalWonderCandidateError);
      expect(candidates.entries()).eql([]);
    })
  );

  it('refuses a second wonder of the same name', (): void => {
    const candidates = new NaturalWonderCandidates();

    candidates.register({
      Wonder: TestRock,
      sitsOn: [Grassland],
      at: { latitude: 0, longitude: 0 },
    });

    expect(() =>
      candidates.register({
        Wonder: TestRock,
        sitsOn: [Grassland],
        at: { latitude: 0, longitude: 0 },
      })
    ).throw(NaturalWonderCandidateError);
  });
});
