import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { parseWithZodSchema } from '../common/pipes/zod-validation.pipe.js';
import { mapPrismaError } from '../common/prisma/prisma-error.helper.js';
import type { Equipment } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  EquipmentStatus,
  EquipmentType,
} from './equipments.data.js';
import {
  CreateEquipmentSchema,
  type CreateEquipmentDto,
  type QueryEquipmentsDto,
  type UpdateEquipmentDto,
} from './schemas/equipment.schema.js';

@Injectable()
export class EquipmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryEquipmentsDto) {
    const typeFilter = query.type ?? query.category;
    const where: { type?: string; status?: string } = {};
    if (typeFilter) where.type = typeFilter;
    if (query.status) where.status = query.status;

    return this.prisma.$transaction(async (tx) => {
      const total = await tx.equipment.count({ where });
      const totalPages = Math.ceil(total / query.limit);
      const data =
        query.page > totalPages
          ? []
          : await tx.equipment.findMany({
              where,
              skip: (query.page - 1) * query.limit,
              take: query.limit,
              orderBy: { id: 'asc' },
            });
      return {
        data: data.map((item) => this.toResponse(item)),
        meta: { page: query.page, limit: query.limit, total, totalPages },
      };
    });
  }

  async search(keyword: string) {
    const needle = keyword.toLowerCase();
    const rows = await this.prisma.$queryRaw<Equipment[]>`
      SELECT id, name, assetCode, type, status, pricePerDay, stock, year, createdAt
      FROM equipments
      WHERE LOCATE(
        CAST(${needle} AS BINARY),
        CAST(LOWER(name) AS BINARY)
      ) > 0
      ORDER BY id ASC
    `;
    return rows.map((item) => this.toResponse(item));
  }

  async findOne(id: number) {
    const item = await this.prisma.equipment.findUnique({ where: { id } });
    if (!item) {
      throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }
    return this.toResponse(item);
  }

  async create(data: CreateEquipmentDto) {
    try {
      const item = await this.prisma.equipment.create({ data });
      return this.toResponse(item);
    } catch (error) {
      throw mapPrismaError(error, {
        uniqueField: 'assetCode',
        uniqueMessage: 'assetCode นี้ถูกใช้ไปแล้ว',
      });
    }
  }

  async update(id: number, changes: UpdateEquipmentDto) {
    const existing = await this.findOne(id);
    parseWithZodSchema(CreateEquipmentSchema, {
      name: existing.name,
      assetCode: existing.assetCode ?? undefined,
      type: existing.type as EquipmentType,
      status: existing.status as EquipmentStatus,
      pricePerDay: existing.pricePerDay,
      stock: existing.stock,
      year: existing.year,
      ...changes,
    });

    try {
      const item = await this.prisma.equipment.update({
        where: { id },
        data: changes,
      });
      return this.toResponse(item);
    } catch (error) {
      throw mapPrismaError(error, {
        notFoundMessage: `ไม่พบอุปกรณ์รหัส ${id}`,
        uniqueField: 'assetCode',
        uniqueMessage: 'assetCode นี้ถูกใช้ไปแล้ว',
      });
    }
  }

  async borrow(id: number) {
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.equipment.updateMany({
        where: { id, stock: { gt: 0 } },
        data: { stock: { decrement: 1 } },
      });

      if (updated.count === 0) {
        const existing = await tx.equipment.findUnique({ where: { id } });
        if (!existing) {
          throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
        }
        throw new BadRequestException({
          statusCode: 400,
          message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
          errors: [
            {
              field: 'stock',
              message: 'อุปกรณ์หมดสต็อก ไม่สามารถยืมได้',
            },
          ],
        });
      }

      const item = await tx.equipment.findUniqueOrThrow({ where: { id } });
      return this.toResponse(item);
    });
  }

  async remove(id: number): Promise<void> {
    try {
      await this.prisma.equipment.delete({ where: { id } });
    } catch (error) {
      throw mapPrismaError(error, {
        notFoundMessage: `ไม่พบอุปกรณ์รหัส ${id}`,
        uniqueField: 'assetCode',
        uniqueMessage: 'assetCode นี้ถูกใช้ไปแล้ว',
      });
    }
  }

  private toResponse(item: Equipment) {
    return {
      ...item,
      pricePerDay:
        typeof item.pricePerDay === 'number'
          ? item.pricePerDay
          : Number(item.pricePerDay),
    };
  }
}
