import { z } from 'zod';
import {
  IntIdSchema,
  LimitSchema,
  PageSchema,
  SearchQuerySchema,
} from '../../common/schemas/common.schema.js';

export const BookCategorySchema = z.enum([
  'hardware',
  'system',
  'programming',
  'database',
  'network',
  'security',
  'ai',
]);

export const CreateBookSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'ต้องระบุชื่อหนังสือ')
    .max(150, 'ชื่อหนังสือยาวเกิน 150 อักขระ'),
  author: z
    .string()
    .trim()
    .min(1, 'ต้องระบุชื่อผู้แต่ง')
    .max(100, 'ชื่อผู้แต่งยาวเกิน 100 อักขระ'),
  category: BookCategorySchema,
  price: z
    .number()
    .int('ราคาต้องเป็นจำนวนเต็ม')
    .min(0, 'ราคาต้องไม่ติดลบ')
    .max(10000, 'ราคาต้องไม่เกิน 10000'),
  year: z
    .number()
    .int('ปี พ.ศ. ต้องเป็นจำนวนเต็ม')
    .min(2500, 'ปี พ.ศ. ต้องตั้งแต่ 2500 ขึ้นไป')
    .max(2600, 'ปี พ.ศ. ต้องไม่เกิน 2600'),
  isbn: z
    .string()
    .trim()
    .min(1, 'isbn ต้องไม่เป็นข้อความว่าง')
    .max(17, 'isbn ต้องยาวไม่เกิน 17 อักขระ')
    .optional(),
  stock: z
    .number()
    .int('stock ต้องเป็นจำนวนเต็ม')
    .min(0, 'stock ต้องไม่ติดลบ')
    .max(2_147_483_647, 'stock เกินค่าสูงสุดของชนิด INT')
    .optional(),
});

export const UpdateBookSchema = CreateBookSchema.partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  });

export const QueryBooksSchema = z.object({
  category: BookCategorySchema.optional(),
  page: PageSchema,
  limit: LimitSchema,
});

export const SearchBooksSchema = SearchQuerySchema;
export const BookIdSchema = IntIdSchema;

export type CreateBookDto = z.infer<typeof CreateBookSchema>;
export type UpdateBookDto = z.infer<typeof UpdateBookSchema>;
export type QueryBooksDto = z.infer<typeof QueryBooksSchema>;
export type SearchBooksDto = z.infer<typeof SearchBooksSchema>;
export type BookIdDto = z.infer<typeof BookIdSchema>;
