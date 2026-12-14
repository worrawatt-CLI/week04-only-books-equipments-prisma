import { z } from 'zod';
import {
  LimitSchema,
  PageSchema,
  SearchQuerySchema,
} from '../../common/schemas/common.schema.js';
import { MENU_CATEGORIES } from '../menus.data.js';

export const MenuCategorySchema = z.enum(MENU_CATEGORIES);

const BaseMenuSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'ต้องระบุชื่ออาหาร')
    .max(120, 'ชื่ออาหารต้องไม่เกิน 120 อักขระ'),
  shop: z
    .string()
    .trim()
    .min(1, 'ต้องระบุชื่อร้าน')
    .max(60, 'ชื่อร้านต้องไม่เกิน 60 อักขระ'),
  category: MenuCategorySchema,
  price: z
    .number()
    .int('ราคาต้องเป็นจำนวนเต็ม')
    .min(10, 'ราคาต้องตั้งแต่ 10 บาทขึ้นไป')
    .max(500, 'ราคาต้องไม่เกิน 500 บาท'),
  spicyLevel: z
    .number()
    .int('spicyLevel ต้องเป็นจำนวนเต็ม')
    .min(0, 'spicyLevel ต้องตั้งแต่ 0 ขึ้นไป')
    .max(5, 'spicyLevel ต้องไม่เกิน 5'),
});

export const CreateMenuSchema = BaseMenuSchema.refine(
  (data) =>
    (data.category !== 'drink' && data.category !== 'dessert') ||
    data.spicyLevel === 0,
  {
    path: ['spicyLevel'],
    message: "หาก category เป็น 'drink' หรือ 'dessert' ค่า spicyLevel ต้องเป็น 0 เท่านั้น",
  },
);

export const UpdateMenuSchema = BaseMenuSchema.partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(
    (data) =>
      (data.category !== 'drink' && data.category !== 'dessert') ||
      data.spicyLevel === undefined ||
      data.spicyLevel === 0,
    {
      path: ['spicyLevel'],
      message: "หาก category เป็น 'drink' หรือ 'dessert' ค่า spicyLevel ต้องเป็น 0 เท่านั้น",
    },
  );

export const QueryMenusSchema = z.object({
  shop: z.string().trim().min(1).optional(),
  category: MenuCategorySchema.optional(),
  maxPrice: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.coerce
      .number()
      .int('maxPrice ต้องเป็นจำนวนเต็ม')
      .min(0, 'maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป')
      .optional(),
  ),
  page: PageSchema,
  limit: LimitSchema,
});

export const SearchMenusSchema = SearchQuerySchema;

export type CreateMenuDto = z.infer<typeof CreateMenuSchema>;
export type UpdateMenuDto = z.infer<typeof UpdateMenuSchema>;
export type QueryMenusDto = z.infer<typeof QueryMenusSchema>;
export type SearchMenusDto = z.infer<typeof SearchMenusSchema>;
