import { INestApplication, VersioningType } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { Express, NextFunction, Request, Response } from 'express';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { z } from 'zod';
import { AppModule } from './../src/app.module.js';
import { books as initialBooks } from './../src/books/books.data.js';
import { equipments as initialEquipments } from './../src/equipments/equipments.data.js';
import { Prisma } from './../src/generated/prisma/client.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

function createFakeDecimal(num: number) {
  return {
    toNumber: () => num,
    valueOf: () => num,
    toString: () => String(num),
  };
}

function makePrismaKnownError(code: string) {
  return new Prisma.PrismaClientKnownRequestError(`Simulated ${code}`, {
    code,
    clientVersion: '7.10.1',
  });
}

function createInMemoryPrismaService() {
  const bookRows = initialBooks.map((b) => ({
    ...b,
    price: createFakeDecimal(b.price),
    isbn: null as string | null,
    stock: 0,
    createdAt: new Date('2026-12-14T00:00:00.000Z'),
  }));
  let nextBookId = 11;

  const equipmentRows = initialEquipments.map((e) => ({
    ...e,
    assetCode: null as string | null,
    pricePerDay: createFakeDecimal(e.pricePerDay),
    stock: e.status === 'repair' ? 0 : 3,
    createdAt: new Date('2026-12-14T00:00:00.000Z'),
  }));
  let nextEquipmentId = 11;

  const client = {
    $connect: async () => {},
    $disconnect: async () => {},
    $transaction: async <T>(fn: (tx: typeof client) => Promise<T>) => fn(client),
    $queryRaw: async (strings: TemplateStringsArray, ...values: unknown[]) => {
      const sql = strings.join(' ');
      const needle =
        typeof values[0] === 'string' ? values[0].toLowerCase() : '';
      if (sql.includes('FROM books')) {
        return bookRows.filter((b) =>
          `${b.title} ${b.author}`.toLowerCase().includes(needle),
        );
      }
      return equipmentRows.filter((e) =>
        e.name.toLowerCase().includes(needle),
      );
    },
    book: {
      count: async ({ where }: { where?: { category?: string } } = {}) =>
        where?.category
          ? bookRows.filter((b) => b.category === where.category).length
          : bookRows.length,
      findMany: async ({
        where,
        skip = 0,
        take = 10,
      }: {
        where?: { category?: string };
        skip?: number;
        take?: number;
      }) => {
        const filtered = where?.category
          ? bookRows.filter((b) => b.category === where.category)
          : bookRows;
        return filtered.slice(skip, skip + take);
      },
      findUnique: async ({ where }: { where: { id: number } }) =>
        bookRows.find((b) => b.id === where.id) ?? null,
      create: async ({ data }: { data: Record<string, unknown> }) => {
        if (data.isbn && bookRows.some((b) => b.isbn === data.isbn)) {
          throw makePrismaKnownError('P2002');
        }
        const row = {
          id: nextBookId++,
          title: String(data.title),
          author: String(data.author),
          category: String(data.category),
          price: createFakeDecimal(Number(data.price)),
          year: Number(data.year),
          isbn: (data.isbn as string | undefined) ?? null,
          stock: typeof data.stock === 'number' ? data.stock : 0,
          createdAt: new Date(),
        };
        bookRows.push(row);
        return row;
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: number };
        data: Record<string, unknown>;
      }) => {
        const idx = bookRows.findIndex((b) => b.id === where.id);
        if (idx === -1) throw makePrismaKnownError('P2025');
        if (
          data.isbn &&
          bookRows.some((b) => b.isbn === data.isbn && b.id !== where.id)
        ) {
          throw makePrismaKnownError('P2002');
        }
        const current = bookRows[idx];
        const updated = {
          ...current,
          ...data,
          price:
            data.price !== undefined
              ? createFakeDecimal(Number(data.price))
              : current.price,
        };
        bookRows[idx] = updated;
        return updated;
      },
      delete: async ({ where }: { where: { id: number } }) => {
        const idx = bookRows.findIndex((b) => b.id === where.id);
        if (idx === -1) throw makePrismaKnownError('P2025');
        const [removed] = bookRows.splice(idx, 1);
        return removed;
      },
    },
    equipment: {
      count: async ({
        where,
      }: { where?: { type?: string; status?: string } } = {}) =>
        equipmentRows.filter((e) => {
          if (where?.type && e.type !== where.type) return false;
          if (where?.status && e.status !== where.status) return false;
          return true;
        }).length,
      findMany: async ({
        where,
        skip = 0,
        take = 10,
      }: {
        where?: { type?: string; status?: string };
        skip?: number;
        take?: number;
      }) =>
        equipmentRows
          .filter((e) => {
            if (where?.type && e.type !== where.type) return false;
            if (where?.status && e.status !== where.status) return false;
            return true;
          })
          .slice(skip, skip + take),
      findUnique: async ({ where }: { where: { id: number } }) =>
        equipmentRows.find((e) => e.id === where.id) ?? null,
      findUniqueOrThrow: async ({ where }: { where: { id: number } }) => {
        const row = equipmentRows.find((e) => e.id === where.id);
        if (!row) throw makePrismaKnownError('P2025');
        return row;
      },
      create: async ({ data }: { data: Record<string, unknown> }) => {
        if (
          data.assetCode &&
          equipmentRows.some((e) => e.assetCode === data.assetCode)
        ) {
          throw makePrismaKnownError('P2002');
        }
        const row = {
          id: nextEquipmentId++,
          name: String(data.name),
          assetCode: (data.assetCode as string | undefined) ?? null,
          type: String(data.type) as (typeof equipmentRows)[number]['type'],
          status: String(data.status) as (typeof equipmentRows)[number]['status'],
          pricePerDay: createFakeDecimal(Number(data.pricePerDay)),
          stock: typeof data.stock === 'number' ? data.stock : 0,
          year: Number(data.year),
          createdAt: new Date(),
        };
        equipmentRows.push(row);
        return row;
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: number };
        data: Record<string, unknown>;
      }) => {
        const idx = equipmentRows.findIndex((e) => e.id === where.id);
        if (idx === -1) throw makePrismaKnownError('P2025');
        if (
          data.assetCode &&
          equipmentRows.some(
            (e) => e.assetCode === data.assetCode && e.id !== where.id,
          )
        ) {
          throw makePrismaKnownError('P2002');
        }
        const current = equipmentRows[idx];
        const updated = {
          ...current,
          ...data,
          pricePerDay:
            data.pricePerDay !== undefined
              ? createFakeDecimal(Number(data.pricePerDay))
              : current.pricePerDay,
        };
        equipmentRows[idx] = updated;
        return updated;
      },
      updateMany: async ({
        where,
        data,
      }: {
        where: { id: number; stock?: { gt: number } };
        data: { stock?: { decrement: number } };
      }) => {
        const row = equipmentRows.find(
          (e) =>
            e.id === where.id &&
            (where.stock?.gt === undefined || e.stock > where.stock.gt),
        );
        if (!row) return { count: 0 };
        if (data.stock?.decrement) row.stock -= data.stock.decrement;
        return { count: 1 };
      },
      delete: async ({ where }: { where: { id: number } }) => {
        const idx = equipmentRows.findIndex((e) => e.id === where.id);
        if (idx === -1) throw makePrismaKnownError('P2025');
        const [removed] = equipmentRows.splice(idx, 1);
        return removed;
      },
    },
  };

  return client;
}

describe('04-books-equipments-prisma (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    z.config(z.locales.th());
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(createInMemoryPrismaService())
      .compile();

    app = moduleFixture.createNestApplication();
    const expressApp = app.getHttpAdapter().getInstance() as Express;
    expressApp.disable('x-powered-by');
    expressApp.use((_req: Request, res: Response, next: NextFunction) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('Referrer-Policy', 'no-referrer');
      res.setHeader('Cache-Control', 'no-store');
      next();
    });
    app.enableVersioning({ type: VersioningType.URI });
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('sets security headers and removes X-Powered-By', async () => {
    const res = await request(app.getHttpServer())
      .get('/v1/books?page=1&limit=2')
      .expect(200);

    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
  });

  describe('Books (/v1/books) via Prisma', () => {
    it('supports pagination, duplicate isbn 409, id validation 400, and 404', async () => {
      const list = await request(app.getHttpServer())
        .get('/v1/books?page=1&limit=5')
        .expect(200);
      expect(list.body.data).toHaveLength(5);
      expect(typeof list.body.data[0].price).toBe('number');

      const created = await request(app.getHttpServer())
        .post('/v1/books')
        .send({
          title: 'สถาปัตยกรรมระบบฝั่งเซิร์ฟเวอร์',
          author: 'อรรถวิท ชังคมานนท์',
          category: 'programming',
          price: 450,
          year: 2569,
          isbn: '9780000000001',
          stock: 2,
        })
        .expect(201);
      expect(created.body.id).toBe(11);

      await request(app.getHttpServer())
        .post('/v1/books')
        .send({
          title: 'ซ้ำ',
          author: 'ผู้ทดสอบ',
          category: 'programming',
          price: 300,
          year: 2569,
          isbn: '9780000000001',
        })
        .expect(409);

      await request(app.getHttpServer()).get('/v1/books/abc').expect(400);
      await request(app.getHttpServer()).get('/v1/books/9999').expect(404);
    });
  });

  describe('Equipments (/v1/equipments) via Prisma', () => {
    it('supports atomic borrow, stock=0 400, and duplicate assetCode 409', async () => {
      const created = await request(app.getHttpServer())
        .post('/v1/equipments')
        .send({
          name: 'Sony Alpha A7C II',
          assetCode: 'CAM-2026-001',
          type: 'camera',
          status: 'available',
          pricePerDay: 1100,
          stock: 1,
          year: 2567,
        })
        .expect(201);

      const borrowed = await request(app.getHttpServer())
        .post(`/v1/equipments/${created.body.id}/borrow`)
        .expect(200);
      expect(borrowed.body.stock).toBe(0);

      await request(app.getHttpServer())
        .post(`/v1/equipments/${created.body.id}/borrow`)
        .expect(400);

      await request(app.getHttpServer())
        .post('/v1/equipments')
        .send({
          name: 'Dup Camera',
          assetCode: 'CAM-2026-001',
          type: 'camera',
          status: 'available',
          pricePerDay: 900,
          year: 2567,
        })
        .expect(409);
    });
  });

  describe('Menus (/v1/menus) in-memory from 03-Pipe-Validation-Zod', () => {
    it('runs in memory without Prisma and enforces drink/dessert spicyLevel=0', async () => {
      const res = await request(app.getHttpServer())
        .get('/v1/menus?maxPrice=60')
        .expect(200);
      expect(res.body.data.length).toBeGreaterThan(0);

      await request(app.getHttpServer())
        .post('/v1/menus')
        .send({
          name: 'ชาเย็นเผ็ด',
          shop: 'มุมกาแฟสด',
          category: 'drink',
          price: 35,
          spicyLevel: 2,
        })
        .expect(400);

      const created = await request(app.getHttpServer())
        .post('/v1/menus')
        .send({
          name: 'ชาเขียว',
          shop: 'มุมกาแฟสด',
          category: 'drink',
          price: 40,
          spicyLevel: 0,
        })
        .expect(201);
      expect(created.body.id).toBe(11);
      expect(created.body).not.toHaveProperty('sku');
    });
  });

  describe('Bookings (/v1/bookings) in-memory from 03-Pipe-Validation-Zod', () => {
    it('runs in memory without Prisma and validates real date and startHour+hours<=20', async () => {
      await request(app.getHttpServer())
        .post('/v1/bookings')
        .send({
          room: 'R301',
          bookedBy: 'สมชาย ใจดี',
          date: '2026-02-31',
          startHour: 10,
          hours: 2,
        })
        .expect(400);

      await request(app.getHttpServer())
        .post('/v1/bookings')
        .send({
          room: 'R301',
          bookedBy: 'สมชาย ใจดี',
          date: '2026-12-10',
          startHour: 18,
          hours: 3,
        })
        .expect(400);

      const created = await request(app.getHttpServer())
        .post('/v1/bookings')
        .send({
          room: 'R401',
          bookedBy: 'สมชาย ใจดี',
          date: '2026-12-10',
          startHour: 10,
          hours: 2,
        })
        .expect(201);
      expect(created.body.id).toBe(11);
      expect(created.body).not.toHaveProperty('bookingCode');
    });
  });
});
