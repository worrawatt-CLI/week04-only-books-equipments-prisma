import { z } from 'zod';
import {
  DateStringSchema,
  LimitSchema,
  PageSchema,
  SearchQuerySchema,
} from '../../common/schemas/common.schema.js';
import { BOOKING_ROOMS } from '../bookings.data.js';

export const BookingRoomSchema = z.enum(BOOKING_ROOMS);

const BaseBookingSchema = z.object({
  room: BookingRoomSchema,
  bookedBy: z
    .string()
    .trim()
    .min(1, 'ต้องระบุชื่อผู้จอง')
    .max(80, 'ชื่อผู้จองต้องไม่เกิน 80 อักขระ'),
  date: DateStringSchema,
  startHour: z
    .number()
    .int('startHour ต้องเป็นจำนวนเต็ม')
    .min(8, 'startHour ต้องตั้งแต่ 8 นาฬิกาขึ้นไป')
    .max(18, 'startHour ต้องไม่เกิน 18 นาฬิกา'),
  hours: z
    .number()
    .int('hours ต้องเป็นจำนวนเต็ม')
    .min(1, 'hours ต้องตั้งแต่ 1 ชั่วโมงขึ้นไป')
    .max(4, 'hours ต้องไม่เกิน 4 ชั่วโมง'),
});

export const CreateBookingSchema = BaseBookingSchema.refine(
  (data) => data.startHour + data.hours <= 20,
  {
    path: ['hours'],
    message: 'เวลาสิ้นสุดการจอง (startHour + hours) ต้องไม่เกิน 20 นาฬิกา',
  },
);

export const UpdateBookingSchema = BaseBookingSchema.partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(
    (data) =>
      data.startHour === undefined ||
      data.hours === undefined ||
      data.startHour + data.hours <= 20,
    {
      path: ['hours'],
      message: 'เวลาสิ้นสุดการจอง (startHour + hours) ต้องไม่เกิน 20 นาฬิกา',
    },
  );

export const QueryBookingsSchema = z.object({
  room: BookingRoomSchema.optional(),
  date: DateStringSchema.optional(),
  page: PageSchema,
  limit: LimitSchema,
});

export const SearchBookingsSchema = SearchQuerySchema;

export type CreateBookingDto = z.infer<typeof CreateBookingSchema>;
export type UpdateBookingDto = z.infer<typeof UpdateBookingSchema>;
export type QueryBookingsDto = z.infer<typeof QueryBookingsSchema>;
export type SearchBookingsDto = z.infer<typeof SearchBookingsSchema>;
