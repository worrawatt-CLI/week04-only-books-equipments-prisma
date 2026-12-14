import { Injectable, NotFoundException } from '@nestjs/common';
import { paginate } from '../common/pagination.js';
import { parseWithZodSchema } from '../common/pipes/zod-validation.pipe.js';
import { Booking, BookingRoom, bookings } from './bookings.data.js';
import { CreateBookingSchema } from './schemas/booking.schema.js';

@Injectable()
export class BookingsService {
  private items: Booking[] = bookings.map((b) => ({ ...b }));
  private nextId = 11;

  findAll(
    room: BookingRoom | undefined,
    date: string | undefined,
    page: number,
    limit: number,
  ) {
    const filtered = this.items.filter((item) => {
      if (room !== undefined && item.room !== room) return false;
      if (date !== undefined && item.date !== date) return false;
      return true;
    });
    return paginate(filtered, page, limit);
  }

  search(keyword: string): Booking[] {
    const k = keyword.toLowerCase();
    return this.items.filter((b) => b.bookedBy.toLowerCase().includes(k));
  }

  findOne(id: number): Booking {
    const item = this.items.find((b) => b.id === id);
    if (!item) {
      throw new NotFoundException(`ไม่พบการจองรหัส ${id}`);
    }
    return item;
  }

  create(input: Omit<Booking, 'id'>): Booking {
    const item: Booking = { id: this.nextId++, ...input };
    this.items.push(item);
    return item;
  }

  update(id: number, changes: Partial<Omit<Booking, 'id'>>): Booking {
    const item = this.findOne(id);
    const merged = parseWithZodSchema(CreateBookingSchema, {
      ...item,
      ...changes,
    });
    Object.assign(item, merged);
    return item;
  }

  remove(id: number): void {
    const item = this.findOne(id);
    this.items.splice(this.items.indexOf(item), 1);
  }
}
