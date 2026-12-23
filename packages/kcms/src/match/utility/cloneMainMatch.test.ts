import { config } from 'config';
import { describe, expect, it } from 'vitest';
import { TeamID } from '../../team/models/team';
import { CreateMainMatchArgs, MainMatch, MainMatchID } from '../model/main';
import { RunResult, RunResultID } from '../model/runResult';
import { cloneMainMatch } from './cloneMainMatch';

describe('cloneMainMatch', () => {
  const createRunResults = (matchID: string, teamID1: TeamID, teamID2: TeamID) =>
    [teamID1, teamID2].map((teamID, i) =>
      RunResult.new({
        id: `${matchID}-${i}` as RunResultID,
        goalTimeSeconds: (i + 1) * 10,
        points: 10 - i,
        teamID,
        finishState: 'FINISHED',
      })
    );

  const createArgs = (
    id: string,
    matchIndex: number,
    teamID1: TeamID,
    teamID2: TeamID,
    parentMatchID: string,
    childMatches: { match1: MainMatch; match2: MainMatch } | undefined = undefined
  ): CreateMainMatchArgs => ({
    id: id as MainMatchID,
    courseIndex: 1,
    matchIndex,
    departmentType: config.departmentTypes[0],
    teamID1,
    teamID2,
    winnerID: teamID1,
    runResults: createRunResults(id, teamID1, teamID2),
    parentMatchID: parentMatchID as MainMatchID,
    childMatches: childMatches,
  });

  const from = MainMatch.new({
    ...createArgs('1', 3, '2' as TeamID, '3' as TeamID, '10', {
      match1: MainMatch.new(createArgs('11', 1, '2' as TeamID, '4' as TeamID, '1')),
      match2: MainMatch.new(createArgs('12', 2, '3' as TeamID, '5' as TeamID, '1')),
    }),
  });

  it('正しいインスタンスを複製できる - 値が等しい', () => {
    const cloned = cloneMainMatch(from);

    expect(cloned).toStrictEqual(from);
    expect(cloned.getRunResults()).toStrictEqual(from.getRunResults());
    expect(cloned.getChildMatches()?.match1).toStrictEqual(from.getChildMatches()?.match1);
    expect(cloned.getChildMatches()?.match2).toStrictEqual(from.getChildMatches()?.match2);
  });

  it('正しいインスタンスを複製できる - 参照が異なる', () => {
    const cloned = cloneMainMatch(from);
    const clonedRunResults = cloned.getRunResults();

    expect(cloned).not.toBe(from);
    expect(clonedRunResults).not.toBe(from.getRunResults());
    from.getRunResults().forEach((runResult, i) => {
      expect(clonedRunResults[i]).not.toBe(runResult);
    });
    expect(cloned.getChildMatches()?.match1).not.toBe(from.getChildMatches()?.match1);
    expect(cloned.getChildMatches()?.match2).not.toBe(from.getChildMatches()?.match2);
  });
});
