import { z } from 'zod';
import {
  IntIdSchema,
  LimitSchema,
  PageSchema,
  SearchQuerySchema,
} from '../../common/schemas/common.schema.js';
import { EQUIPMENT_STATUSES, EQUIPMENT_TYPES } from '../equipments.data.js';

export const EquipmentTypeSchema = z.enum(EQUIPMENT_TYPES);
export const EquipmentStatusSchema = z.enum(EQUIPMENT_STATUSES);

const BaseEquipmentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'ต้องระบุชื่ออุปกรณ์')
    .max(120, 'ชื่ออุปกรณ์ต้องไม่เกิน 120 อักขระ'),
  assetCode: z
    .string()
    .trim()
    .min(1, 'assetCode ต้องไม่เป็นข้อความว่าง')
    .max(20, 'assetCode ต้องยาวไม่เกิน 20 อักขระ')
    .optional(),
  type: EquipmentTypeSchema,
  status: EquipmentStatusSchema,
  pricePerDay: z
    .number()
    .int('pricePerDay ต้องเป็นจำนวนเต็ม')
    .min(0, 'pricePerDay ต้องไม่ติดลบ')
    .max(5000, 'pricePerDay ต้องไม่เกิน 5000'),
  stock: z
    .number()
    .int('stock ต้องเป็นจำนวนเต็ม')
    .min(0, 'stock ต้องไม่ติดลบ')
    .max(2_147_483_647, 'stock เกินค่าสูงสุดของชนิด INT')
    .optional(),
  year: z
    .number()
    .int('ปี พ.ศ. ต้องเป็นจำนวนเต็ม')
    .min(2550, 'ปี พ.ศ. ต้องตั้งแต่ 2550 ขึ้นไป')
    .max(2569, 'ปี พ.ศ. ต้องไม่เกิน 2569'),
});

export const CreateEquipmentSchema = BaseEquipmentSchema.refine(
  (data) => data.status !== 'repair' || data.pricePerDay === 0,
  {
    path: ['pricePerDay'],
    message: "หาก status เป็น 'repair' ค่า pricePerDay ต้องเป็น 0 เท่านั้น",
  },
);

export const UpdateEquipmentSchema = BaseEquipmentSchema.partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(
    (data) =>
      data.status !== 'repair' ||
      data.pricePerDay === undefined ||
      data.pricePerDay === 0,
    {
      path: ['pricePerDay'],
      message: "หาก status เป็น 'repair' ค่า pricePerDay ต้องเป็น 0 เท่านั้น",
    },
  );

export const QueryEquipmentsSchema = z.object({
  type: EquipmentTypeSchema.optional(),
  category: EquipmentTypeSchema.optional(),
  status: EquipmentStatusSchema.optional(),
  page: PageSchema,
  limit: LimitSchema,
});

export const SearchEquipmentsSchema = SearchQuerySchema;
export const EquipmentIdSchema = IntIdSchema;

export type CreateEquipmentDto = z.infer<typeof CreateEquipmentSchema>;
export type UpdateEquipmentDto = z.infer<typeof UpdateEquipmentSchema>;
export type QueryEquipmentsDto = z.infer<typeof QueryEquipmentsSchema>;
export type SearchEquipmentsDto = z.infer<typeof SearchEquipmentsSchema>;
export type EquipmentIdDto = z.infer<typeof EquipmentIdSchema>;
