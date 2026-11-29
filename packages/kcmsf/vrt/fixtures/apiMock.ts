import type { Page, Route } from "@playwright/test";
import {
  FIXED_TIME,
  vrtMatches,
  vrtRanking,
  vrtTeams,
  vrtTournament,
} from "./data";

export type AuthState = "authenticated" | "unauthenticated";

type ApiResponse = {
  readonly status: number;
  readonly json?: unknown;
};

type ApiRoute = {
  readonly path: string;
  readonly respond: (params: Readonly<Record<string, string>>) => ApiResponse;
};

const API_PREFIX = "/api";
const MATCH_WEBSOCKET_URL = "**/api/match/**/ws/**";
const FONT_URLS = [
  "https://fonts.googleapis.com/**",
  "https://fonts.gstatic.com/**",
];

const authCheckResponses = {
  authenticated: { status: 200, json: { message: "ok" } },
  unauthenticated: { status: 401 },
} satisfies Record<AuthState, ApiResponse>;

const allMatches = [...vrtMatches.pre, ...vrtMatches.main];

const ok = (json: unknown): ApiResponse => ({ status: 200, json });

const okOrNotFound = (json: unknown): ApiResponse =>
  json === undefined ? { status: 404 } : ok(json);

const apiRoutes = (auth: AuthState): readonly ApiRoute[] => [
  { path: "/", respond: () => authCheckResponses[auth] },
  { path: "/logout", respond: () => ({ status: 200 }) },
  { path: "/team", respond: () => ok({ teams: vrtTeams }) },
  {
    path: "/team/:id",
    respond: ({ id }) => okOrNotFound(vrtTeams.find((team) => team.id === id)),
  },
  { path: "/match", respond: () => ok(vrtMatches) },
  { path: "/match/public", respond: () => ok(vrtMatches) },
  {
    path: "/match/:matchType",
    respond: ({ matchType }) =>
      ok(allMatches.filter((match) => match.matchType === matchType)),
  },
  {
    path: "/match/:matchType/:id",
    respond: ({ matchType, id }) =>
      okOrNotFound(
        allMatches.find(
          (match) => match.matchType === matchType && match.id === id
        )
      ),
  },
  {
    path: "/match/main/:departmentType/tournament",
    respond: () => ok(vrtTournament),
  },
  {
    path: "/contest/:matchType/:departmentType/ranking",
    respond: () => ok(vrtRanking),
  },
];

const toSegments = (path: string): string[] =>
  path.split("/").filter((segment) => segment !== "");

const matchPath = (
  pattern: string,
  path: string
): Record<string, string> | undefined => {
  const patternSegments = toSegments(pattern);
  const pathSegments = toSegments(path);
  if (patternSegments.length !== pathSegments.length) return undefined;

  const params: Record<string, string> = {};
  for (const [index, patternSegment] of patternSegments.entries()) {
    const pathSegment = pathSegments[index];
    if (patternSegment.startsWith(":")) {
      params[patternSegment.slice(1)] = pathSegment;
    } else if (patternSegment !== pathSegment) {
      return undefined;
    }
  }
  return params;
};

const isApiUrl = (url: URL): boolean =>
  url.pathname === API_PREFIX || url.pathname.startsWith(`${API_PREFIX}/`);

const fulfillApi = async (
  route: Route,
  routes: readonly ApiRoute[]
): Promise<void> => {
  const { pathname } = new URL(route.request().url());
  const path = pathname.slice(API_PREFIX.length);

  if (route.request().method() === "GET") {
    for (const apiRoute of routes) {
      const params = matchPath(apiRoute.path, path);
      if (params) return route.fulfill(apiRoute.respond(params));
    }
  }

  return route.fulfill({
    status: 500,
    json: { error: "Unmocked VRT API route", path: pathname },
  });
};

export const installVrtMocks = async (
  page: Page,
  options: { auth: AuthState }
): Promise<void> => {
  const routes = apiRoutes(options.auth);

  await page.clock.setFixedTime(FIXED_TIME);
  await Promise.all([
    ...FONT_URLS.map((url) => page.route(url, (route) => route.abort())),
    page.routeWebSocket(MATCH_WEBSOCKET_URL, () => {}),
    page.route(isApiUrl, (route) => fulfillApi(route, routes)),
  ]);
};
