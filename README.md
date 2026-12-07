# Library Management System
NestJS + Prisma (SQLite) API + React (Vite) client.

## Run
### API
    cd api && npm install
    npx prisma migrate dev --name init
    npm run prisma:seed
    npm run start:dev        # http://localhost:3000
### Client
    cd client && npm install
    npm run dev              # http://localhost:5173

## Seed accounts
Admin  admin@lib.com  admin123
User   user@lib.com   user123
