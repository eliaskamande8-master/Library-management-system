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
