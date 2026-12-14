export const MENU_CATEGORIES = ['rice', 'noodle', 'drink', 'dessert'] as const;
export type MenuCategory = (typeof MENU_CATEGORIES)[number];

export type Menu = {
  id: number;
  name: string;
  shop: string;
  category: MenuCategory;
  price: number;
  spicyLevel: number;
};

export const menus: Menu[] = [
  { id: 1, name: 'ข้าวกะเพราหมูสับไข่ดาว', shop: 'ครัวป้าแจ๋ว', category: 'rice', price: 55, spicyLevel: 4 },
  { id: 2, name: 'ข้าวผัดกุ้ง', shop: 'ครัวป้าแจ๋ว', category: 'rice', price: 65, spicyLevel: 1 },
  { id: 3, name: 'ก๋วยเตี๋ยวต้มยำสุโขทัย', shop: 'ร้านก๋วยเตี๋ยวลุงชัย', category: 'noodle', price: 50, spicyLevel: 3 },
  { id: 4, name: 'บะหมี่หมูแดงแห้ง', shop: 'ร้านก๋วยเตี๋ยวลุงชัย', category: 'noodle', price: 45, spicyLevel: 0 },
  { id: 5, name: 'ผัดไทยกุ้งสด', shop: 'เรือนไทยโภชนา', category: 'noodle', price: 70, spicyLevel: 2 },
  { id: 6, name: 'ข้าวหมูทอดกระเทียม', shop: 'เรือนไทยโภชนา', category: 'rice', price: 50, spicyLevel: 0 },
  { id: 7, name: 'ชาไทยเย็น', shop: 'มุมกาแฟสด', category: 'drink', price: 35, spicyLevel: 0 },
  { id: 8, name: 'ชามะนาว', shop: 'มุมกาแฟสด', category: 'drink', price: 30, spicyLevel: 0 },
  { id: 9, name: 'ข้าวเหนียวมะม่วง', shop: 'บ้านขนมหวาน', category: 'dessert', price: 60, spicyLevel: 0 },
  { id: 10, name: 'บัวลอยไข่หวาน', shop: 'บ้านขนมหวาน', category: 'dessert', price: 35, spicyLevel: 0 },
];
