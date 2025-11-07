import { createAuth } from '@keystone-6/auth';
import { statelessSessions } from '@keystone-6/core/session';

const SESSION_SECRET = process.env.SESSION_SECRET || 'change_me';

export const session = statelessSessions({
  secret: SESSION_SECRET,
  maxAge: 60 * 60 * 24 * 30 // 30 days
});

export const { withAuth } = createAuth({
  listKey: 'User',
  identityField: 'email',
  secretField: 'password',
  sessionData: 'id name email isAdmin',
  initFirstItem: {
    fields: ['name', 'email', 'password'],
    itemData: { isAdmin: true }
  }
});
