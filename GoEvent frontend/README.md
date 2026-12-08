# GoEvent – frontend

React 18 + Vite single-page app.

```bash
npm install
cp .env.example .env.local   # optional: point VITE_API_URL at the backend
npm start                    # http://localhost:3000
npm run build                # production build in ./build
```

If `VITE_API_URL` is empty the app runs in **demo mode**: a built-in mock API
(`src/api/demo.js`) stores everything in the browser's localStorage, so the
static site is fully usable without a server.
