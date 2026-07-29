# Backend

Express.js backend for the inventory frontend using:

- Express 5
- Drizzle ORM
- SQLite
- Better Auth

## Scripts

```bash
npm install
npm run db:generate
npm run db:migrate
npm run db:bootstrap-admin
npm run dev
```

## Initial Admin

Set `INITIAL_ADMIN_NAME`, `INITIAL_ADMIN_EMAIL`, and `INITIAL_ADMIN_PASSWORD`
in `.env` before running `npm run db:bootstrap-admin`. The command creates only
the first admin and does not insert sample inventory data.
