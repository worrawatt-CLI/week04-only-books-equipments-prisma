import { Injectable, NotFoundException } from '@nestjs/common';
import { mapPrismaError } from '../common/prisma/prisma-error.helper.js';
import type { Book } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateBookDto,
  QueryBooksDto,
  UpdateBookDto,
} from './schemas/book.schema.js';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ category, page, limit }: QueryBooksDto) {
    const where = category ? { category } : {};
    return this.prisma.$transaction(async (tx) => {
      const total = await tx.book.count({ where });
      const totalPages = Math.ceil(total / limit);
      const data =
        page > totalPages
          ? []
          : await tx.book.findMany({
              where,
              skip: (page - 1) * limit,
              take: limit,
              orderBy: { id: 'asc' },
            });
      return {
        data: data.map((book) => this.toResponse(book)),
        meta: { page, limit, total, totalPages },
      };
    });
  }

  async search(keyword: string) {
    const needle = keyword.toLowerCase();
    const rows = await this.prisma.$queryRaw<Book[]>`
      SELECT id, title, author, category, price, year, isbn, stock, createdAt
      FROM books
      WHERE LOCATE(
        CAST(${needle} AS BINARY),
        CAST(LOWER(CONCAT(title, ' ', author)) AS BINARY)
      ) > 0
      ORDER BY id ASC
    `;
    return rows.map((book) => this.toResponse(book));
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({ where: { id } });
    if (!book) {
      throw new NotFoundException(`ไม่พบหนังสือรหัส ${id}`);
    }
    return this.toResponse(book);
  }

  async create(data: CreateBookDto) {
    try {
      const book = await this.prisma.book.create({ data });
      return this.toResponse(book);
    } catch (error) {
      throw mapPrismaError(error, {
        uniqueField: 'isbn',
        uniqueMessage: 'ISBN นี้ถูกใช้ไปแล้ว',
      });
    }
  }

  async update(id: number, data: UpdateBookDto) {
    try {
      const book = await this.prisma.book.update({ where: { id }, data });
      return this.toResponse(book);
    } catch (error) {
      throw mapPrismaError(error, {
        notFoundMessage: `ไม่พบหนังสือรหัส ${id}`,
        uniqueField: 'isbn',
        uniqueMessage: 'ISBN นี้ถูกใช้ไปแล้ว',
      });
    }
  }

  async remove(id: number): Promise<void> {
    try {
      await this.prisma.book.delete({ where: { id } });
    } catch (error) {
      throw mapPrismaError(error, {
        notFoundMessage: `ไม่พบหนังสือรหัส ${id}`,
        uniqueField: 'isbn',
        uniqueMessage: 'ISBN นี้ถูกใช้ไปแล้ว',
      });
    }
  }

  private toResponse(book: Book) {
    return {
      ...book,
      price:
        typeof book.price === 'number' ? book.price : Number(book.price),
    };
  }
}
