import { config } from "config";
import type { GetRankingResponse } from "../../src/types/api/contest";
import type {
  GetMatchesResponse,
  GetTournament,
} from "../../src/types/api/match";
import type { BriefTeam, MainMatch, PreMatch } from "../../src/types/match";
import type { Team } from "../../src/types/team";

export const FIXED_TIME = new Date("2025-01-15T10:30:00+09:00");

const departmentType = config.departmentTypes[0];

export const vrtTeams = [
  {
    id: "vrt-team-1",
    name: "はなびらちーむ",
    entryCode: "1",
    members: ["さくら", "あおい"],
    clubName: "Rubyクラブ",
    robotType: config.robotTypes[0],
    departmentType,
    isEntered: true,
  },
  {
    id: "vrt-team-2",
    name: "ひまわり",
    entryCode: "2",
    members: ["ゆうた"],
    clubName: "",
    robotType: config.robotTypes[1],
    departmentType,
    isEntered: false,
  },
  {
    id: "vrt-team-3",
    name: "優勝するぞ",
    entryCode: "3",
    members: ["ちひろ", "ゆうと"],
    clubName: "Pythonクラブ",
    robotType: config.robotTypes[0],
    departmentType,
    isEntered: true,
  },
] satisfies Team[];

const [team1, team2, team3] = vrtTeams;

const brief = ({ id, name }: Team): BriefTeam => ({ id, teamName: name });

const tournamentOnlyTeam = {
  id: "vrt-team-4",
  teamName: "ゲストチーム",
} satisfies BriefTeam;

export const vrtPreActiveMatch = {
  id: "vrt-pre-active",
  matchCode: "1-1",
  departmentType,
  matchType: "pre",
  leftTeam: brief(team1),
  rightTeam: brief(team2),
  runResults: [],
} satisfies PreMatch;

const vrtPreEndedMatch = {
  id: "vrt-pre-ended",
  matchCode: "1-2",
  departmentType,
  matchType: "pre",
  leftTeam: brief(team3),
  rightTeam: brief(team2),
  runResults: [
    {
      id: "vrt-run-pre-1",
      teamID: team3.id,
      points: 8,
      finishState: "goal",
      goalTimeSeconds: 130,
    },
    {
      id: "vrt-run-pre-2",
      teamID: team2.id,
      points: 3,
      finishState: "finished",
      goalTimeSeconds: null,
    },
  ],
} satisfies PreMatch;

export const vrtMainEndedMatch = {
  id: "vrt-main-ended",
  matchCode: "1-1",
  departmentType,
  matchType: "main",
  team1: brief(team1),
  team2: brief(team2),
  winnerID: team1.id,
  runResults: [
    {
      id: "vrt-run-main-1",
      teamID: team1.id,
      points: 9,
      finishState: "goal",
      goalTimeSeconds: 95,
    },
    {
      id: "vrt-run-main-2",
      teamID: team2.id,
      points: 4,
      finishState: "finished",
      goalTimeSeconds: null,
    },
    {
      id: "vrt-run-main-3",
      teamID: team2.id,
      points: 6,
      finishState: "goal",
      goalTimeSeconds: 150,
    },
    {
      id: "vrt-run-main-4",
      teamID: team1.id,
      points: 8,
      finishState: "goal",
      goalTimeSeconds: 110,
    },
  ],
} satisfies MainMatch;

const vrtMainActiveMatch = {
  id: "vrt-main-active",
  matchCode: "1-3",
  departmentType,
  matchType: "main",
  team1: brief(team1),
  team2: brief(team3),
  winnerID: "",
  runResults: [
    {
      id: "vrt-run-main-5",
      teamID: team1.id,
      points: 9,
      finishState: "goal",
      goalTimeSeconds: 100,
    },
    {
      id: "vrt-run-main-6",
      teamID: team3.id,
      points: 5,
      finishState: "finished",
      goalTimeSeconds: null,
    },
  ],
} satisfies MainMatch;

export const vrtMatches = {
  pre: [vrtPreActiveMatch, vrtPreEndedMatch],
  main: [vrtMainEndedMatch, vrtMainActiveMatch],
} satisfies GetMatchesResponse;

export const vrtRanking = [
  {
    rank: 1,
    teamID: team3.id,
    teamName: team3.name,
    points: 8,
    goalTimeSeconds: 130,
  },
  {
    rank: 2,
    teamID: team2.id,
    teamName: team2.name,
    points: 3,
    goalTimeSeconds: null,
  },
  {
    rank: 3,
    teamID: team1.id,
    teamName: team1.name,
    points: 0,
    goalTimeSeconds: null,
  },
] satisfies GetRankingResponse;

export const vrtTournament = {
  id: vrtMainActiveMatch.id,
  matchCode: vrtMainActiveMatch.matchCode,
  departmentType,
  matchType: "main",
  team1: vrtMainActiveMatch.team1,
  team2: vrtMainActiveMatch.team2,
  winnerID: vrtMainActiveMatch.winnerID,
  childMatch1: {
    id: vrtMainEndedMatch.id,
    matchCode: vrtMainEndedMatch.matchCode,
    departmentType,
    matchType: "main",
    team1: vrtMainEndedMatch.team1,
    team2: vrtMainEndedMatch.team2,
    winnerID: vrtMainEndedMatch.winnerID,
  },
  childMatch2: {
    id: "vrt-main-semifinal",
    matchCode: "1-2",
    departmentType,
    matchType: "main",
    team1: brief(team3),
    team2: tournamentOnlyTeam,
    winnerID: team3.id,
  },
} satisfies GetTournament;
