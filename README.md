# TradeLog MERN Boilerplate

This workspace contains a minimal MERN (MongoDB, Express, React, Node) boilerplate.

Structure:

- `server/` — Express API server
- `client/` — React (Vite) client implementing the provided landing page design

Quick start (run in two terminals):

Server:

```
cd "d:/Code/Trading Logbook/server"
npm install
npm run dev
```

Client:

```
cd "d:/Code/Trading Logbook/client"
npm install
npm run dev
```

API:

- `GET /api/ping` — returns `{ message: 'pong' }`

Notes:

- Set `MONGO_URI` in `server/.env` for database connection.
- To build for production, run `npm run build` in `client/` and serve the `dist` from the server.
