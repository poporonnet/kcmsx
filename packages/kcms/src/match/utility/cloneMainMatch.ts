import { MainMatch } from '../model/main';
import { cloneRunResult } from './cloneRunResult';

export const cloneMainMatch = (from: MainMatch): MainMatch => {
  const childMatches = from.getChildMatches();

  return MainMatch.reconstruct({
    id: from.getID(),
    courseIndex: from.getCourseIndex(),
    matchIndex: from.getMatchIndex(),
    departmentType: from.getDepartmentType(),
    teamID1: from.getTeamID1(),
    teamID2: from.getTeamID2(),
    winnerID: from.getWinnerID(),
    runResults: from.getRunResults().map(cloneRunResult),
    parentMatchID: from.getParentID(),
    childMatches: childMatches && {
      match1: cloneMainMatch(childMatches.match1),
      match2: cloneMainMatch(childMatches.match2),
    },
  });
};
