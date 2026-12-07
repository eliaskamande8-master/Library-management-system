# Deployment
Backend: Node 20 host (Railway/Render/Fly). Set DATABASE_URL, JWT_SECRET, JWT_EXPIRES_IN, PORT.
Build: npm install && npx prisma generate && npm run build
Start: npx prisma migrate deploy && node dist/main.js

Frontend: Vercel/Netlify. Build `npm run build`, output `dist`, env `VITE_API_URL=https://your-api`.
