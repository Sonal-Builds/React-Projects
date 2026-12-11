# TanStack Todo App

A small React + Vite to-do app for learning TanStack Query. JSON Server provides
the REST API and saves changes to `db.json`.

## Run locally

Use two terminals from this folder:

```sh
npm install
npm run server
```

In the second terminal:

```sh
npm run dev
```

Open the local URL printed by Vite. The API runs at `http://localhost:3001`.
Keep the JSON Server process running while using the app.

## Learning notes

- `src/api.js` contains the REST requests.
- `src/App.jsx` uses `useQuery` to load todos and `useMutation` for create,
  update, and delete. Each successful mutation invalidates the `todos` query,
  causing React Query to fetch the latest server data.
- `db.json` is the JSON Server database. Updates are written to this file.

## Available operations

`GET /todos`, `POST /todos`, `PATCH /todos/:id`, and `DELETE /todos/:id`.
