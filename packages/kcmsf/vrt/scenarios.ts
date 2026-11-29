import { expect, type Page } from "@playwright/test";
import type { AuthState } from "./fixtures/apiMock";
import {
  vrtMainEndedMatch,
  vrtPreActiveMatch,
  vrtRanking,
  vrtTeams,
  vrtTournament,
} from "./fixtures/data";

export type VrtScenario = {
  readonly id: string;
  readonly path: string;
  readonly auth: AuthState;
  readonly waitForReady: (page: Page) => Promise<void>;
  readonly fullPage?: boolean;
};

const expectHeading = (page: Page, name: string) =>
  expect(page.getByRole("heading", { name, exact: true })).toBeVisible();

const expectText = (page: Page, text: string) =>
  expect(page.getByText(text, { exact: true })).toBeVisible();

const expectPreActiveTeams = async (page: Page) => {
  await expectText(page, vrtPreActiveMatch.leftTeam.teamName);
  await expectText(page, vrtPreActiveMatch.rightTeam.teamName);
};

const waitForAnimationFrames = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      )
  );

export const VRT_SCENARIOS: readonly VrtScenario[] = [
  {
    id: "login",
    path: "/",
    auth: "unauthenticated",
    waitForReady: async (page) => {
      await expectHeading(page, "kcmsx login");
      await expect(page.locator(".mantine-LoadingOverlay-root")).toBeHidden();
    },
  },
  {
    id: "home",
    path: "/",
    auth: "authenticated",
    waitForReady: (page) => expectHeading(page, "Home"),
  },
  {
    id: "teams",
    path: "/team",
    auth: "authenticated",
    waitForReady: (page) =>
      expect(
        page.getByRole("row").filter({ hasText: vrtTeams[0].name })
      ).toBeVisible(),
  },
  {
    id: "register",
    path: "/register",
    auth: "authenticated",
    waitForReady: (page) => expectHeading(page, "チーム登録"),
  },
  {
    id: "register-bulk",
    path: "/register/bulk",
    auth: "authenticated",
    waitForReady: (page) => expectHeading(page, "一括登録"),
  },
  {
    id: "match-list",
    path: "/matchlist",
    auth: "authenticated",
    waitForReady: async (page) => {
      await expectHeading(page, "試合表");
      await expectText(page, vrtPreActiveMatch.matchCode);
    },
  },
  {
    id: "public-match-list",
    path: "/public/matchlist",
    auth: "unauthenticated",
    waitForReady: async (page) => {
      await expectHeading(page, "試合表");
      await expectText(page, vrtPreActiveMatch.matchCode);
    },
  },
  {
    id: "result",
    path: "/result",
    auth: "authenticated",
    waitForReady: async (page) => {
      await expectHeading(page, "試合結果");
      await expect(
        page
          .getByRole("row")
          .filter({ hasText: vrtPreActiveMatch.leftTeam.teamName })
          .first()
      ).toBeVisible();
    },
  },
  {
    id: "ranking",
    path: "/ranking",
    auth: "authenticated",
    waitForReady: async (page) => {
      await expectHeading(page, "ランキング");
      await expectText(page, vrtRanking[0].teamName);
    },
  },
  {
    id: "tournament",
    path: "/tournament",
    auth: "authenticated",
    waitForReady: async (page) => {
      await expectHeading(page, "本戦トーナメント");
      await expect(
        page.locator("svg g.rd3t-node").getByText(vrtTournament.matchCode, {
          exact: true,
        })
      ).toBeVisible();
      await waitForAnimationFrames(page);
    },
  },
  {
    id: "match-exhibition",
    path: "/match",
    auth: "authenticated",
    waitForReady: async (page) => {
      await expectText(page, "03:00");
      await expectText(page, "左右を反転");
    },
  },
  {
    id: "match-active",
    path: `/match/pre/${vrtPreActiveMatch.id}`,
    auth: "authenticated",
    waitForReady: async (page) => {
      await expectPreActiveTeams(page);
      await expectText(page, "03:00");
      await expect(page.getByText("オフライン", { exact: true })).toBeHidden();
    },
  },
  {
    id: "match-result",
    path: `/match/main/${vrtMainEndedMatch.id}`,
    auth: "authenticated",
    waitForReady: async (page) => {
      await expectText(page, "ベストタイム");
      await expectText(page, "勝利チーム");
    },
  },
  {
    id: "match-view",
    path: `/match/pre/${vrtPreActiveMatch.id}/view`,
    auth: "authenticated",
    waitForReady: async (page) => {
      await expectPreActiveTeams(page);
      await expectText(page, "オンライン");
    },
  },
];
