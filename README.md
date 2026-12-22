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

1. Import the repository into Vercel with the repository root as the **Root Directory**.
2. Keep the **Build Command** as `npm run build` and the **Output Directory** as `dist`.
3. Add these Vercel environment variables for Production (and Preview if needed):
   - `MONGODB_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = a long, unique secret
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD` = credentials for the initial production admin account
   - `ALLOWED_ORIGIN` = your Vercel site URL, such as `https://your-project.vercel.app`
4. Deploy. The Express API is exposed through Vercel Functions under `/api`; the frontend calls it on the same domain. Chat updates use HTTP polling rather than Socket.IO.
5. In MongoDB Atlas, allow network access for your Vercel deployment. Test `https://your-project.vercel.app/api/health` after deploying.

## Checks

```sh
npm run build
npm run lint
```
# ECOM
