import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';

export interface PrismaErrorMappingOptions {
  notFoundMessage?: string;
  uniqueField: string;
  uniqueMessage: string;
}

export function mapPrismaError(
  error: unknown,
  options: PrismaErrorMappingOptions,
): unknown {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    return error;
  }

  if (error.code === 'P2025' && options.notFoundMessage) {
    return new NotFoundException(options.notFoundMessage);
  }

  if (error.code === 'P2002') {
    return new ConflictException({
      statusCode: 409,
      message: 'ข้อมูลซ้ำกับรายการที่มีอยู่แล้ว',
      errors: [
        {
          field: options.uniqueField,
          message: options.uniqueMessage,
        },
      ],
    });
  }

  if (error.code === 'P2000') {
    const details = error.meta?.driverAdapterError as
      | { cause?: { column?: string } }
      | undefined;
    const column = details?.cause?.column ?? error.meta?.column_name;
    return new BadRequestException({
      statusCode: 400,
      message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
      errors: [
        {
          field: typeof column === 'string' ? column : 'body',
          message: 'ข้อความยาวเกินขนาดที่ฐานข้อมูลรับได้',
        },
      ],
    });
  }

  return error;
}
