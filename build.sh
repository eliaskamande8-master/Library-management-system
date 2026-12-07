#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

# Ensure root dirs
mkdir -p api/prisma api/src/{prisma,auth,books/dto,genres,borrow-requests,spaces,bookings} \
         api/test client/src/{components,pages/admin,context,lib} docs

wf() { local p="$1"; mkdir -p "$(dirname "$p")"; cat > "$p"; }

# ============================================================ ROOT
wf README.md <<'EOF'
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
EOF

wf DEPLOYMENT.md <<'EOF'
# Deployment
Backend: Node 20 host (Railway/Render/Fly). Set DATABASE_URL, JWT_SECRET, JWT_EXPIRES_IN, PORT.
Build: npm install && npx prisma generate && npm run build
Start: npx prisma migrate deploy && node dist/main.js

Frontend: Vercel/Netlify. Build `npm run build`, output `dist`, env `VITE_API_URL=https://your-api`.
EOF

wf .gitignore <<'EOF'
node_modules
dist
.env
*.db
*.db-journal
.DS_Store
EOF

wf docs/postman_collection.json <<'EOF'
{
  "info": { "name": "Library Management System", "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json" },
  "variable": [{ "key": "baseUrl", "value": "http://localhost:3000" }, { "key": "token", "value": "" }],
  "item": [
    { "name": "Auth Login", "request": { "method": "POST", "header": [{ "key": "Content-Type", "value": "application/json" }], "body": { "mode": "raw", "raw": "{\"email\":\"admin@lib.com\",\"password\":\"admin123\"}" }, "url": "{{baseUrl}}/auth/login" } },
    { "name": "Books List", "request": { "method": "GET", "url": "{{baseUrl}}/books" } },
    { "name": "Spaces", "request": { "method": "GET", "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }], "url": "{{baseUrl}}/spaces" } }
  ]
}
EOF

# ============================================================ API
wf api/.env <<'EOF'
DATABASE_URL="file:./dev.db"
JWT_SECRET="change-me-in-production"
JWT_EXPIRES_IN="7d"
PORT=3000
EOF

wf api/.gitignore <<'EOF'
node_modules
dist
.env
*.db
*.db-journal
coverage
EOF

wf api/package.json <<'EOF'
{
  "name": "library-api",
  "version": "1.0.0",
  "scripts": {
    "build": "nest build",
    "start": "nest start",
    "start:dev": "nest start --watch",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "prisma:seed": "ts-node prisma/seed.ts",
    "test:e2e": "jest --config ./test/jest-e2e.json"
  },
  "prisma": { "seed": "ts-node prisma/seed.ts" },
  "dependencies": {
    "@nestjs/common": "^10.0.0",
    "@nestjs/config": "^3.0.0",
    "@nestjs/core": "^10.0.0",
    "@nestjs/jwt": "^10.0.0",
    "@nestjs/passport": "^10.0.0",
    "@nestjs/platform-express": "^10.0.0",
    "@prisma/client": "^5.0.0",
    "bcrypt": "^5.1.0",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.0",
    "passport": "^0.6.0",
    "passport-jwt": "^4.0.1",
    "reflect-metadata": "^0.1.13",
    "rxjs": "^7.8.1"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.0.0",
    "@nestjs/testing": "^10.0.0",
    "@types/bcrypt": "^5.0.0",
    "@types/jest": "^29.5.0",
    "@types/node": "^20.0.0",
    "@types/passport-jwt": "^3.0.9",
    "@types/supertest": "^2.0.12",
    "jest": "^29.5.0",
    "prisma": "^5.0.0",
    "supertest": "^6.3.3",
    "ts-jest": "^29.1.0",
    "ts-node": "^10.9.1",
    "typescript": "^5.1.0"
  }
}
EOF

wf api/tsconfig.json <<'EOF'
{
  "compilerOptions": {
    "module": "commonjs", "target": "ES2021", "outDir": "./dist",
    "baseUrl": "./", "experimentalDecorators": true, "emitDecoratorMetadata": true,
    "esModuleInterop": true, "skipLibCheck": true, "strictNullChecks": false
  },
  "include": ["src/**/*", "prisma/**/*", "test/**/*"]
}
EOF

wf api/nest-cli.json <<'EOF'
{ "collection": "@nestjs/schematics", "sourceRoot": "src" }
EOF

wf api/prisma/schema.prisma <<'EOF'
generator client { provider = "prisma-client-js" }
datasource db { provider = "sqlite"; url = env("DATABASE_URL") }

enum Role { USER ADMIN }
enum BorrowStatus { PENDING APPROVED REJECTED RETURNED }
enum BookingStatus { PENDING CONFIRMED CANCELLED }

model User {
  id             Int             @id @default(autoincrement())
  email          String          @unique
  password       String
  name           String
  role           Role            @default(USER)
  borrowRequests BorrowRequest[]
  bookings       Booking[]
  createdAt      DateTime        @default(now())
}
model Genre {
  id    Int    @id @default(autoincrement())
  name  String @unique
  books Book[]
}
model Book {
  id             Int             @id @default(autoincrement())
  title          String
  author         String
  description    String?
  coverUrl       String?
  available      Boolean         @default(true)
  genreId        Int?
  genre          Genre?          @relation(fields: [genreId], references: [id])
  borrowRequests BorrowRequest[]
  createdAt      DateTime        @default(now())
}
model BorrowRequest {
  id        Int          @id @default(autoincrement())
  userId    Int
  bookId    Int
  status    BorrowStatus @default(PENDING)
  user      User         @relation(fields: [userId], references: [id])
  book      Book         @relation(fields: [bookId], references: [id])
  createdAt DateTime     @default(now())
}
model Space {
  id       Int       @id @default(autoincrement())
  name     String
  capacity Int
  bookings Booking[]
}
model Booking {
  id        Int           @id @default(autoincrement())
  userId    Int
  spaceId   Int
  date      DateTime
  status    BookingStatus @default(PENDING)
  user      User          @relation(fields: [userId], references: [id])
  space     Space         @relation(fields: [spaceId], references: [id])
  createdAt DateTime      @default(now())
}
EOF

wf api/prisma/seed.ts <<'EOF'
import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
const prisma = new PrismaClient();
async function main() {
  const ap = await bcrypt.hash('admin123', 10);
  const up = await bcrypt.hash('user123', 10);
  await prisma.user.upsert({ where: { email: 'admin@lib.com' }, update: {}, create: { email: 'admin@lib.com', password: ap, name: 'Admin', role: Role.ADMIN } });
  await prisma.user.upsert({ where: { email: 'user@lib.com' },  update: {}, create: { email: 'user@lib.com',  password: up, name: 'User',  role: Role.USER } });
  const f = await prisma.genre.upsert({ where: { name: 'Fiction' }, update: {}, create: { name: 'Fiction' } });
  const s = await prisma.genre.upsert({ where: { name: 'Sci-Fi'  }, update: {}, create: { name: 'Sci-Fi'  } });
  const n = await prisma.genre.upsert({ where: { name: 'Non-Fiction' }, update: {}, create: { name: 'Non-Fiction' } });
  const books = [
    { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', description: 'Classic novel.', genreId: f.id },
    { title: 'Dune', author: 'Frank Herbert', description: 'Sci-fi epic.', genreId: s.id },
    { title: '1984', author: 'George Orwell', description: 'Dystopian.', genreId: s.id },
    { title: 'Sapiens', author: 'Yuval Noah Harari', description: 'History of humankind.', genreId: n.id }
  ];
  for (const b of books) if (!(await prisma.book.findFirst({ where: { title: b.title } }))) await prisma.book.create({ data: b });
  const spaces = [{ name: 'Study Room A', capacity: 4 }, { name: 'Study Room B', capacity: 8 }];
  for (const sp of spaces) if (!(await prisma.space.findFirst({ where: { name: sp.name } }))) await prisma.space.create({ data: sp });
  console.log('Seed complete.');
}
main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
EOF

wf api/src/prisma/prisma.service.ts <<'EOF'
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit()    { await this.$connect(); }
  async onModuleDestroy() { await this.$disconnect(); }
}
EOF

wf api/src/prisma/prisma.module.ts <<'EOF'
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
@Global()
@Module({ providers: [PrismaService], exports: [PrismaService] })
export class PrismaModule {}
EOF

wf api/src/auth/roles.decorator.ts <<'EOF'
import { SetMetadata } from '@nestjs/common';
export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
EOF

wf api/src/auth/roles.guard.ts <<'EOF'
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  canActivate(ctx: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [ctx.getHandler(), ctx.getClass()]);
    if (!required || required.length === 0) return true;
    const { user } = ctx.switchToHttp().getRequest();
    return !!user && required.includes(user.role);
  }
}
EOF

wf api/src/auth/jwt.strategy.ts <<'EOF'
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({ jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), secretOrKey: process.env.JWT_SECRET || 'change-me' });
  }
  async validate(payload: any) { return { userId: payload.sub, email: payload.email, role: payload.role }; }
}
EOF

wf api/src/auth/jwt-auth.guard.ts <<'EOF'
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
EOF

wf api/src/auth/auth.service.ts <<'EOF'
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}
  async register(email: string, password: string, name: string) {
    const hash = await bcrypt.hash(password, 10);
    const user = await this.prisma.user.create({ data: { email, password: hash, name } });
    return this.sign(user);
  }
  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    return this.sign(user);
  }
  private sign(user: { id: number; email: string; role: string }) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return { access_token: this.jwt.sign(payload), user: { id: user.id, email: user.email, role: user.role } };
  }
}
EOF

wf api/src/auth/auth.controller.ts <<'EOF'
import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}
  @Post('register') register(@Body() dto: { email: string; password: string; name: string }) { return this.auth.register(dto.email, dto.password, dto.name); }
  @Post('login')    login(@Body() dto: { email: string; password: string }) { return this.auth.login(dto.email, dto.password); }
}
EOF

wf api/src/auth/auth.module.ts <<'EOF'
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';
@Module({
  imports: [PassportModule, JwtModule.register({ secret: process.env.JWT_SECRET || 'change-me', signOptions: { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } })],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService]
})
export class AuthModule {}
EOF

wf api/src/books/dto/create-book.dto.ts <<'EOF'
import { IsOptional, IsString, IsInt } from 'class-validator';
export class CreateBookDto {
  @IsString() title: string;
  @IsString() author: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() coverUrl?: string;
  @IsOptional() @IsInt() genreId?: number;
}
EOF

wf api/src/books/books.service.ts <<'EOF'
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}
  findAll(q?: string) {
    return this.prisma.book.findMany({
      where: q ? { OR: [{ title: { contains: q } }, { author: { contains: q } }] } : undefined,
      include: { genre: true }, orderBy: { createdAt: 'desc' }
    });
  }
  async findOne(id: number) {
    const b = await this.prisma.book.findUnique({ where: { id }, include: { genre: true } });
    if (!b) throw new NotFoundException('Book not found');
    return b;
  }
  create(dto: CreateBookDto) { return this.prisma.book.create({ data: dto }); }
  update(id: number, dto: Partial<CreateBookDto>) { return this.prisma.book.update({ where: { id }, data: dto }); }
  remove(id: number) { return this.prisma.book.delete({ where: { id } }); }
}
EOF

wf api/src/books/books.controller.ts <<'EOF'
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query, UseGuards } from '@nestjs/common';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
@Controller('books')
export class BooksController {
  constructor(private books: BooksService) {}
  @Get() findAll(@Query('q') q?: string) { return this.books.findAll(q); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.books.findOne(id); }
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('ADMIN') @Post()
  create(@Body() dto: CreateBookDto) { return this.books.create(dto); }
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('ADMIN') @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: Partial<CreateBookDto>) { return this.books.update(id, dto); }
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('ADMIN') @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) { return this.books.remove(id); }
}
EOF

wf api/src/books/books.module.ts <<'EOF'
import { Module } from '@nestjs/common';
import { BooksController } from './books.controller';
import { BooksService } from './books.service';
@Module({ controllers: [BooksController], providers: [BooksService], exports: [BooksService] })
export class BooksModule {}
EOF

wf api/src/genres/genres.controller.ts <<'EOF'
import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
@Controller('genres')
export class GenresController {
  constructor(private prisma: PrismaService) {}
  @Get() findAll() { return this.prisma.genre.findMany(); }
}
EOF

wf api/src/genres/genres.module.ts <<'EOF'
import { Module } from '@nestjs/common';
import { GenresController } from './genres.controller';
@Module({ controllers: [GenresController] })
export class GenresModule {}
EOF

wf api/src/borrow-requests/borrow-requests.controller.ts <<'EOF'
import { Body, Controller, Get, Param, ParseIntPipe, Post, Put, Req, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
@Controller('borrow-requests')
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(private prisma: PrismaService) {}
  @Post() create(@Req() req: any, @Body() dto: { bookId: number }) {
    return this.prisma.borrowRequest.create({ data: { userId: req.user.userId, bookId: dto.bookId } });
  }
  @Get('mine') mine(@Req() req: any) {
    return this.prisma.borrowRequest.findMany({ where: { userId: req.user.userId }, include: { book: true } });
  }
  @UseGuards(RolesGuard) @Roles('ADMIN') @Get() all() {
    return this.prisma.borrowRequest.findMany({ include: { book: true, user: true } });
  }
  @UseGuards(RolesGuard) @Roles('ADMIN') @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: { status: any }) {
    return this.prisma.borrowRequest.update({ where: { id }, data: { status: dto.status } });
  }
}
EOF

wf api/src/borrow-requests/borrow-requests.module.ts <<'EOF'
import { Module } from '@nestjs/common';
import { BorrowRequestsController } from './borrow-requests.controller';
@Module({ controllers: [BorrowRequestsController] })
export class BorrowRequestsModule {}
EOF

wf api/src/spaces/spaces.controller.ts <<'EOF'
import { Controller, Get, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
@Controller('spaces')
@UseGuards(JwtAuthGuard)
export class SpacesController {
  constructor(private prisma: PrismaService) {}
  @Get() findAll() { return this.prisma.space.findMany(); }
}
EOF

wf api/src/spaces/spaces.module.ts <<'EOF'
import { Module } from '@nestjs/common';
import { SpacesController } from './spaces.controller';
@Module({ controllers: [SpacesController] })
export class SpacesModule {}
EOF

wf api/src/bookings/bookings.controller.ts <<'EOF'
import { Body, Controller, Get, Param, ParseIntPipe, Post, Put, Req, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private prisma: PrismaService) {}
  @Post() create(@Req() req: any, @Body() dto: { spaceId: number; date: string }) {
    return this.prisma.booking.create({ data: { userId: req.user.userId, spaceId: dto.spaceId, date: new Date(dto.date) } });
  }
  @Get('mine') mine(@Req() req: any) {
    return this.prisma.booking.findMany({ where: { userId: req.user.userId }, include: { space: true } });
  }
  @UseGuards(RolesGuard) @Roles('ADMIN') @Get() all() {
    return this.prisma.booking.findMany({ include: { space: true, user: true } });
  }
  @UseGuards(RolesGuard) @Roles('ADMIN') @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: { status: any }) {
    return this.prisma.booking.update({ where: { id }, data: { status: dto.status } });
  }
}
EOF

wf api/src/bookings/bookings.module.ts <<'EOF'
import { Module } from '@nestjs/common';
import { BookingsController } from './bookings.controller';
@Module({ controllers: [BookingsController] })
export class BookingsModule {}
EOF

wf api/src/app.module.ts <<'EOF'
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { BooksModule } from './books/books.module';
import { GenresModule } from './genres/genres.module';
import { BorrowRequestsModule } from './borrow-requests/borrow-requests.module';
import { SpacesModule } from './spaces/spaces.module';
import { BookingsModule } from './bookings/bookings.module';
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PrismaModule, AuthModule, BooksModule, GenresModule, BorrowRequestsModule, SpacesModule, BookingsModule],
})
export class AppModule {}
EOF

wf api/src/main.ts <<'EOF'
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(process.env.PORT || 3000);
  console.log(`API listening on http://localhost:${process.env.PORT || 3000}`);
}
bootstrap();
EOF

wf api/test/jest-e2e.json <<'EOF'
{ "moduleFileExtensions": ["js","json","ts"], "rootDir": ".", "testEnvironment": "node", "testRegex": ".e2e-spec.ts$", "transform": { "^.+\\.(t|j)s$": "ts-jest" } }
EOF

wf api/test/books.e2e-spec.ts <<'EOF'
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
describe('Books (e2e)', () => {
  let app: INestApplication;
  beforeAll(async () => {
    const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = mod.createNestApplication();
    await app.init();
  });
  afterAll(async () => { await app.close(); });
  it('GET /books -> 200', () => request(app.getHttpServer()).get('/books').expect(200));
});
EOF

# ============================================================ CLIENT
wf client/.env <<'EOF'
VITE_API_URL=http://localhost:3000
EOF

wf client/.gitignore <<'EOF'
node_modules
dist
.env
.DS_Store
EOF

wf client/package.json <<'EOF'
{
  "name": "library-client",
  "version": "1.0.0",
  "type": "module",
  "scripts": { "dev": "vite", "build": "vite build", "preview": "vite preview" },
  "dependencies": {
    "axios": "^1.6.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.0.0"
  }
}
EOF

wf client/index.html <<'EOF'
<!DOCTYPE html>
<html lang="en">
  <head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>Library</title></head>
  <body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body>
</html>
EOF

wf client/vite.config.js <<'EOF'
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ plugins: [react()] });
EOF

wf client/src/main.jsx <<'EOF'
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ReadingListProvider } from './context/ReadingListContext';
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ReadingListProvider><App /></ReadingListProvider>
    </BrowserRouter>
  </React.StrictMode>
);
EOF

wf client/src/lib/api.js <<'EOF'
import axios from 'axios';
const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000' });
API.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});
export default API;
EOF

wf client/src/App.jsx <<'EOF'
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import BookDetail from './pages/BookDetail';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ReadingListPage from './pages/ReadingListPage';
import SpaceBookingPage from './pages/SpaceBookingPage';
import AdminBooks from './pages/admin/AdminBooks';
import AdminBorrowRequests from './pages/admin/AdminBorrowRequests';
import AdminBookings from './pages/admin/AdminBookings';
export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/reading-list" element={<ProtectedRoute><ReadingListPage /></ProtectedRoute>} />
        <Route path="/spaces" element={<ProtectedRoute><SpaceBookingPage /></ProtectedRoute>} />
        <Route path="/admin/books" element={<ProtectedRoute admin><AdminBooks /></ProtectedRoute>} />
        <Route path="/admin/borrow-requests" element={<ProtectedRoute admin><AdminBorrowRequests /></ProtectedRoute>} />
        <Route path="/admin/bookings" element={<ProtectedRoute admin><AdminBookings /></ProtectedRoute>} />
      </Routes>
    </>
  );
}
EOF

wf client/src/components/Navbar.jsx <<'EOF'
import { Link, useNavigate } from 'react-router-dom';
export default function Navbar() {
  const nav = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const logout = () => { localStorage.clear(); nav('/login'); };
  const l = { color: '#fff', textDecoration: 'none', marginRight: 12 };
  return (
    <nav style={{ padding: 12, background: '#222', color: '#fff', display: 'flex', alignItems: 'center' }}>
      <Link to="/" style={l}>Home</Link>
      {user && <Link to="/reading-list" style={l}>Reading List</Link>}
      {user && <Link to="/spaces" style={l}>Spaces</Link>}
      {user?.role === 'ADMIN' && <Link to="/admin/books" style={l}>Admin Books</Link>}
      {user?.role === 'ADMIN' && <Link to="/admin/borrow-requests" style={l}>Borrow Requests</Link>}
      {user?.role === 'ADMIN' && <Link to="/admin/bookings" style={l}>Bookings</Link>}
      <span style={{ flex: 1 }} />
      {user ? <button onClick={logout}>Logout ({user.email})</button>
            : <><Link to="/login" style={l}>Login</Link><Link to="/register" style={l}>Register</Link></>}
    </nav>
  );
}
EOF

wf client/src/components/BookCard.jsx <<'EOF'
import { Link } from 'react-router-dom';
export default function BookCard({ book }) {
  return (
    <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12, width: 220 }}>
      <h3 style={{ margin: '0 0 6px' }}>{book.title}</h3>
      <p style={{ margin: '0 0 6px', color: '#555' }}><i>{book.author}</i></p>
      {book.genre && <small style={{ background: '#eee', padding: '2px 6px', borderRadius: 4 }}>{book.genre.name}</small>}
      <div style={{ marginTop: 10 }}><Link to={`/books/${book.id}`}>View details →</Link></div>
    </div>
  );
}
EOF

wf client/src/components/BookGrid.jsx <<'EOF'
import BookCard from './BookCard';
export default function BookGrid({ books }) {
  if (!books?.length) return <p style={{ color: '#777' }}>No books found.</p>;
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 16 }}>{books.map((b) => <BookCard key={b.id} book={b} />)}</div>;
}
EOF

wf client/src/components/SearchBar.jsx <<'EOF'
export default function SearchBar({ value, onChange }) {
  return <input placeholder="Search by title or author..." value={value} onChange={(e) => onChange(e.target.value)} style={{ padding: 8, width: 320, border: '1px solid #ccc', borderRadius: 6 }} />;
}
EOF

wf client/src/components/ProtectedRoute.jsx <<'EOF'
import { Navigate } from 'react-router-dom';
export default function ProtectedRoute({ children, admin = false }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'ADMIN') return <Navigate to="/" replace />;
  return children;
}
EOF

wf client/src/context/ReadingListContext.jsx <<'EOF'
import { createContext, useContext, useEffect, useState } from 'react';
const Ctx = createContext(null);
export function ReadingListProvider({ children }) {
  const [list, setList] = useState(() => JSON.parse(localStorage.getItem('readingList') || '[]'));
  useEffect(() => { localStorage.setItem('readingList', JSON.stringify(list)); }, [list]);
  const add    = (book) => setList((l) => (l.find((b) => b.id === book.id) ? l : [...l, book]));
  const remove = (id)   => setList((l) => l.filter((b) => b.id !== id));
  const clear  = ()     => setList([]);
  return <Ctx.Provider value={{ list, add, remove, clear }}>{children}</Ctx.Provider>;
}
export const useReadingList = () => useContext(Ctx);
EOF

wf client/src/pages/HomePage.jsx <<'EOF'
import { useEffect, useState } from 'react';
import API from '../lib/api';
import SearchBar from '../components/SearchBar';
import BookGrid from '../components/BookGrid';
export default function HomePage() {
  const [books, setBooks] = useState([]);
  const [q, setQ] = useState('');
  useEffect(() => {
    API.get('/books', { params: q ? { q } : {} }).then((r) => setBooks(r.data)).catch(() => setBooks([]));
  }, [q]);
  return (
    <div style={{ padding: 16 }}>
      <h1>Library Catalog</h1>
      <SearchBar value={q} onChange={setQ} />
      <BookGrid books={books} />
    </div>
  );
}
EOF

wf client/src/pages/BookDetail.jsx <<'EOF'
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import API from '../lib/api';
import { useReadingList } from '../context/ReadingListContext';
export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [msg, setMsg]   = useState('');
  const { add } = useReadingList();
  useEffect(() => { API.get(`/books/${id}`).then((r) => setBook(r.data)); }, [id]);
  const requestBorrow = async () => {
    try { await API.post('/borrow-requests', { bookId: book.id }); setMsg('Borrow request submitted.'); }
    catch { setMsg('Please log in as a user to request this book.'); }
  };
  if (!book) return <p style={{ padding: 16 }}>Loading...</p>;
  return (
    <div style={{ padding: 16, maxWidth: 640 }}>
      <h1>{book.title}</h1>
      <h3 style={{ marginTop: 0 }}>{book.author}</h3>
      {book.genre && <p><strong>Genre:</strong> {book.genre.name}</p>}
      <p>{book.description}</p>
      <button onClick={() => add(book)} style={{ marginRight: 8 }}>Add to Reading List</button>
      <button onClick={requestBorrow}>Request Borrow</button>
      {msg && <p style={{ color: '#2a7' }}>{msg}</p>}
    </div>
  );
}
EOF

wf client/src/pages/LoginPage.jsx <<'EOF'
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../lib/api';
export default function LoginPage() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const nav = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/auth/login', { email, password });
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      nav('/');
    } catch { setError('Invalid credentials.'); }
  };
  return (
    <form onSubmit={submit} style={{ padding: 16, display: 'grid', gap: 8, maxWidth: 320 }}>
      <h1>Login</h1>
      <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button type="submit">Login</button>
      {error && <small style={{ color: 'red' }}>{error}</small>}
      <small>No account? <Link to="/register">Register</Link></small>
      <small style={{ color: '#777' }}>admin@lib.com / admin123 — user@lib.com / user123</small>
    </form>
  );
}
EOF

wf client/src/pages/RegisterPage.jsx <<'EOF'
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../lib/api';
export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const nav = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/auth/register', form);
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      nav('/');
    } catch { setError('Registration failed.'); }
  };
  return (
    <form onSubmit={submit} style={{ padding: 16, display: 'grid', gap: 8, maxWidth: 320 }}>
      <h1>Register</h1>
      <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <button type="submit">Create account</button>
      {error && <small style={{ color: 'red' }}>{error}</small>}
      <small>Have an account? <Link to="/login">Login</Link></small>
    </form>
  );
}
EOF

wf client/src/pages/ReadingListPage.jsx <<'EOF'
import { useReadingList } from '../context/ReadingListContext';
import { Link } from 'react-router-dom';
export default function ReadingListPage() {
  const { list, remove, clear } = useReadingList();
  return (
    <div style={{ padding: 16 }}>
      <h1>My Reading List</h1>
      {list.length === 0 && <p>Empty. Browse the <Link to="/">catalog</Link>.</p>}
      <ul>{list.map((b) => (
        <li key={b.id} style={{ marginBottom: 8 }}>
          <strong>{b.title}</strong> — {b.author}{' '}
          <button onClick={() => remove(b.id)} style={{ marginLeft: 8 }}>Remove</button>
        </li>
      ))}</ul>
      {list.length > 0 && <button onClick={clear}>Clear all</button>}
    </div>
  );
}
EOF

wf client/src/pages/SpaceBookingPage.jsx <<'EOF'
import { useEffect, useState } from 'react';
import API from '../lib/api';
export default function SpaceBookingPage() {
  const [spaces, setSpaces]   = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm]       = useState({ spaceId: '', date: '' });
  const [msg, setMsg]         = useState('');
  const load = async () => {
    const [s, b] = await Promise.all([API.get('/spaces'), API.get('/bookings/mine')]);
    setSpaces(s.data); setBookings(b.data);
  };
  useEffect(() => { load(); }, []);
  const submit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/bookings', { spaceId: Number(form.spaceId), date: form.date });
      setMsg('Booking requested.');
      setForm({ spaceId: '', date: '' });
      load();
    } catch { setMsg('Failed to book.'); }
  };
  return (
    <div style={{ padding: 16, maxWidth: 720 }}>
      <h1>Book a Study Space</h1>
      <form onSubmit={submit} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <select value={form.spaceId} onChange={(e) => setForm({ ...form, spaceId: e.target.value })} required>
          <option value="">Select a space</option>
          {spaces.map((s) => <option key={s.id} value={s.id}>{s.name} (cap {s.capacity})</option>)}
        </select>
        <input type="datetime-local" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
        <button type="submit">Book</button>
      </form>
      {msg && <p style={{ color: '#2a7' }}>{msg}</p>}
      <h2>My bookings</h2>
      {bookings.length === 0 && <p>No bookings yet.</p>}
      <ul>{bookings.map((b) => (
        <li key={b.id}>{b.space?.name} — {new Date(b.date).toLocaleString()} — <strong>{b.status}</strong></li>
      ))}</ul>
    </div>
  );
}
EOF

wf client/src/pages/admin/AdminBooks.jsx <<'EOF'
import { useEffect, useState } from 'react';
import API from '../../lib/api';
export default function AdminBooks() {
  const [books, setBooks]   = useState([]);
  const [genres, setGenres] = useState([]);
  const [form, setForm]     = useState({ title: '', author: '', description: '', genreId: '' });
  const load = async () => {
    const [b, g] = await Promise.all([API.get('/books'), API.get('/genres')]);
    setBooks(b.data); setGenres(g.data);
  };
  useEffect(() => { load(); }, []);
  const submit = async (e) => {
    e.preventDefault();
    await API.post('/books', { ...form, genreId: form.genreId ? Number(form.genreId) : undefined });
    setForm({ title: '', author: '', description: '', genreId: '' }); load();
  };
  const remove = async (id) => {
    if (!confirm('Delete this book?')) return;
    await API.delete(`/books/${id}`); load();
  };
  return (
    <div style={{ padding: 16 }}>
      <h1>Admin — Books</h1>
      <form onSubmit={submit} style={{ display: 'grid', gap: 6, maxWidth: 400, marginBottom: 24 }}>
        <input placeholder="Title"  value={form.title}  onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <input placeholder="Author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} required />
        <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <select value={form.genreId} onChange={(e) => setForm({ ...form, genreId: e.target.value })}>
          <option value="">— genre —</option>
          {genres.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
        <button type="submit">Add Book</button>
      </form>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead><tr><th align="left">Title</th><th align="left">Author</th><th align="left">Genre</th><th /></tr></thead>
        <tbody>{books.map((b) => (
          <tr key={b.id} style={{ borderTop: '1px solid #eee' }}>
            <td>{b.title}</td><td>{b.author}</td><td>{b.genre?.name || '—'}</td>
            <td><button onClick={() => remove(b.id)}>Delete</button></td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}
EOF

wf client/src/pages/admin/AdminBorrowRequests.jsx <<'EOF'
import { useEffect, useState } from 'react';
import API from '../../lib/api';
export default function AdminBorrowRequests() {
  const [items, setItems] = useState([]);
  const load = () => API.get('/borrow-requests').then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);
  const update = async (id, status) => { await API.put(`/borrow-requests/${id}`, { status }); load(); };
  return (
    <div style={{ padding: 16 }}>
      <h1>Borrow Requests</h1>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead><tr><th align="left">User</th><th align="left">Book</th><th align="left">Status</th><th /></tr></thead>
        <tbody>{items.map((r) => (
          <tr key={r.id} style={{ borderTop: '1px solid #eee' }}>
            <td>{r.user?.email}</td><td>{r.book?.title}</td><td>{r.status}</td>
            <td>
              <button onClick={() => update(r.id, 'APPROVED')}>Approve</button>{' '}
              <button onClick={() => update(r.id, 'REJECTED')}>Reject</button>{' '}
              <button onClick={() => update(r.id, 'RETURNED')}>Returned</button>
            </td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}
EOF

wf client/src/pages/admin/AdminBookings.jsx <<'EOF'
import { useEffect, useState } from 'react';
import API from '../../lib/api';
export default function AdminBookings() {
  const [items, setItems] = useState([]);
  const load = () => API.get('/bookings').then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);
  const update = async (id, status) => { await API.put(`/bookings/${id}`, { status }); load(); };
  return (
    <div style={{ padding: 16 }}>
      <h1>Space Bookings</h1>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead><tr><th align="left">User</th><th align="left">Space</th><th align="left">Date</th><th align="left">Status</th><th /></tr></thead>
        <tbody>{items.map((b) => (
          <tr key={b.id} style={{ borderTop: '1px solid #eee' }}>
            <td>{b.user?.email}</td><td>{b.space?.name}</td>
            <td>{new Date(b.date).toLocaleString()}</td><td>{b.status}</td>
            <td>
              <button onClick={() => update(b.id, 'CONFIRMED')}>Confirm</button>{' '}
              <button onClick={() => update(b.id, 'CANCELLED')}>Cancel</button>
            </td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}
EOF

echo "✅  Project files created under: $(pwd)"
echo "Next steps:"
echo "  cd api && npm install && npx prisma migrate dev --name init && npm run prisma:seed && npm run start:dev"
echo "  # in a second terminal:"
echo "  cd client && npm install && npm run dev"