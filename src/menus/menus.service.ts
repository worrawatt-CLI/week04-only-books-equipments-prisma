import { Injectable, NotFoundException } from '@nestjs/common';
import { paginate } from '../common/pagination.js';
import { parseWithZodSchema } from '../common/pipes/zod-validation.pipe.js';
import { Menu, MenuCategory, menus } from './menus.data.js';
import { CreateMenuSchema } from './schemas/menu.schema.js';

@Injectable()
export class MenusService {
  private items: Menu[] = menus.map((m) => ({ ...m }));
  private nextId = 11;

  findAll(
    shop: string | undefined,
    category: MenuCategory | undefined,
    maxPrice: number | undefined,
    page: number,
    limit: number,
  ) {
    const filtered = this.items.filter((item) => {
      if (shop !== undefined && item.shop !== shop) return false;
      if (category !== undefined && item.category !== category) return false;
      if (maxPrice !== undefined && item.price > maxPrice) return false;
      return true;
    });
    return paginate(filtered, page, limit);
  }

  search(keyword: string): Menu[] {
    const k = keyword.toLowerCase();
    return this.items.filter((m) =>
      `${m.name} ${m.shop}`.toLowerCase().includes(k),
    );
  }

  findOne(id: number): Menu {
    const item = this.items.find((m) => m.id === id);
    if (!item) {
      throw new NotFoundException(`ไม่พบเมนูรหัส ${id}`);
    }
    return item;
  }

  create(input: Omit<Menu, 'id'>): Menu {
    const item: Menu = { id: this.nextId++, ...input };
    this.items.push(item);
    return item;
  }

  update(id: number, changes: Partial<Omit<Menu, 'id'>>): Menu {
    const item = this.findOne(id);
    const merged = parseWithZodSchema(CreateMenuSchema, {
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
