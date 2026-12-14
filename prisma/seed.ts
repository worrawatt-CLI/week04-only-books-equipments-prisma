import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { books } from '../src/books/books.data.js';
import { equipments } from '../src/equipments/equipments.data.js';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('ต้องกำหนด DATABASE_URL');

const parsed = new URL(url);
const isLocal =
  parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost';

const prisma = new PrismaClient({
  adapter: new PrismaMariaDb({
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 3306,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database: parsed.pathname.replace(/^\//, ''),
    allowPublicKeyRetrieval:
      parsed.searchParams.get('allowPublicKeyRetrieval') === 'true' || isLocal,
  }),
});

try {
  await prisma.$transaction([
    ...books.map((book) =>
      prisma.book.upsert({
        where: { id: book.id },
        create: book,
        update: {},
      }),
    ),
    ...equipments.map((equipment) =>
      prisma.equipment.upsert({
        where: { id: equipment.id },
        create: {
          ...equipment,
          stock: equipment.status === 'repair' ? 0 : 3,
        },
        update: {},
      }),
    ),
  ]);
  console.log(
    'ข้อมูลตั้งต้นพร้อมแล้ว:',
    `books=${books.length}, equipments=${equipments.length}`,
  );
} finally {
  await prisma.$disconnect();
}
