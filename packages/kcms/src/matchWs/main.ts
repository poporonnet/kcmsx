// FIXME: 雑実装, API スキーマを書く, ドキュメント出力

import { upgradeWebSocket } from '@hono/bun';
import { Hono } from 'hono';
import { prismaClient } from '../adaptor';
import { PrismaMainMatchRepository } from '../match/adaptor/prisma/mainMatchRepository';
import { PrismaPreMatchRepository } from '../match/adaptor/prisma/preMatchRepository';
import { MainMatchID } from '../match/model/main';
import { PreMatchID } from '../match/model/pre';
import { FetchMatchService } from '../match/service/fetch';
import { MatchWebSocketController } from './controller';

const preMatchRepository = new PrismaPreMatchRepository(prismaClient);
const mainMatchRepository = new PrismaMainMatchRepository(prismaClient);

const fetchMatchService = new FetchMatchService(preMatchRepository, mainMatchRepository);

const matchWsController = new MatchWebSocketController(fetchMatchService);

export const matchWsHandler = new Hono();

matchWsHandler.get(
  '/match/:matchType/:matchId/ws/view',
  upgradeWebSocket((c) => {
    const { matchId } = c.req.param();

    return {
      onOpen: (_event, ws) => {
        matchWsController.listenMatch(matchId as PreMatchID | MainMatchID, (data) => ws.send(data));
      },
    };
  })
);

matchWsHandler.get(
  '/match/:matchType/:matchId/ws/update',
  upgradeWebSocket((c) => {
    const { matchId } = c.req.param();

    return {
      onMessage: (event) => {
        matchWsController.updateMatchState(
          matchId as PreMatchID | MainMatchID,
          event.data.toString()
        );
      },
    };
  })
);
