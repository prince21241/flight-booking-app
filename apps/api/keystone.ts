import 'dotenv/config';
import { config } from '@keystone-6/core';
import { withAuth, session } from './auth';
import { lists } from './schema';
import { extendGraphqlSchema } from './extend';

const WEB_ORIGIN = process.env.WEB_ORIGIN || 'http://localhost:5173';

export default withAuth(
  config({
    server: {
      port: 4000,
      cors: {
        origin: [WEB_ORIGIN],
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization']
      }
    },
    graphql: {
      path: '/api/graphql'
    },
    db: {
      provider: 'mysql',
      url: process.env.DATABASE_URL || '',
      enableLogging: false,
      idField: { kind: 'cuid' }
    },
    lists,
    session,
    ui: {
      isAccessAllowed: context => !!context.session?.data?.isAdmin
    },
    extendGraphqlSchema
  })
);
