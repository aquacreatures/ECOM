# AquaCreatures and Plants

AquaCreatures and Plants is a 3D botanical exhibition and e-commerce storefront built with React, Three.js / React Three Fiber, GSAP ScrollTrigger, Express, and MongoDB Atlas.

## Run locally

1. Install Node.js 20.19+ or 22.12+.
2. Install dependencies with `npm install`.
3. Configure `.env` (copy from `.env.example` if needed) and set your MongoDB Atlas connection string:
   ```env
   MONGODB_URI=mongodb+srv://<db_username>:<db_password>@<cluster>.mongodb.net/aquacreatures_plants?retryWrites=true&w=majority
   JWT_SECRET=your-random-secret
   PORT=5000
   ```
4. Start the MongoDB Atlas API server:
   ```sh
   npm run server
   ```
5. In a second terminal, start the Vite frontend:
   ```sh
   npm run dev
   ```

## Backend API (`server/index.mjs`)

- `GET /api/health` — Checks MongoDB Atlas connection status.
- `GET /api/products` — Returns the product catalog (auto-seeds initial specimens when empty).
- `POST / PUT / DELETE /api/products` — Admin-only catalog management.
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` — JWT + `bcryptjs` authentication for customers and administrators.
- `GET / POST / PATCH /api/orders` — Order creation and admin order management.
- `POST /api/newsletter` — Saves newsletter subscribers in MongoDB Atlas.

## Deploy to Vercel

1. **Deploy the Backend API + Secure Socket.IO Server (`server/index.mjs`)**:
   - Host `server/index.mjs` on a Node.js host that supports persistent WebSockets (such as **Render**, **Railway**, or **Fly.io**).
   - Set environment variables on your backend host:
     - `MONGODB_URI` = your MongoDB Atlas connection string
     - `JWT_SECRET` = a long random secret
     - `ALLOWED_ORIGIN` = `https://your-project.vercel.app`
2. **Deploy the Frontend to Vercel**:
   - Push this repository to GitHub (or install Vercel CLI with `npm i -g vercel`).
   - Import the repo in **Vercel Dashboard** (settings are preconfigured in `vercel.json`):
     - **Build Command**: `npm run build`
     - **Output Directory**: `dist`
   - Add Vercel Environment Variables:
     - `VITE_API_URL` = `https://your-backend-host.com/api`
     - `VITE_SOCKET_URL` = `https://your-backend-host.com`
   - Click **Deploy**.

## Checks

```sh
npm run build
npm run lint
```
# ECOM
