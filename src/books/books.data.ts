export type Book = {
  id: number;
  title: string;
  author: string;
  category: string;
  price: number;
  year: number;
};

export const books: Book[] = [
  {
    id: 1,
    title: 'สถาปัตยกรรมคอมพิวเตอร์',
    author: 'ธนกฤต วงศ์เรือง',
    category: 'hardware',
    price: 320,
    year: 2562,
  },
  {
    id: 2,
    title: 'ระบบปฏิบัติการสมัยใหม่',
    author: 'ปวีณา สุขเจริญ',
    category: 'system',
    price: 450,
    year: 2563,
  },
  {
    id: 3,
    title: 'โครงสร้างข้อมูลและอัลกอริทึม',
    author: 'ธนกฤต วงศ์เรือง',
    category: 'programming',
    price: 390,
    year: 2564,
  },
  {
    id: 4,
    title: 'ระบบฐานข้อมูลเชิงสัมพันธ์',
    author: 'อนุชา พรหมมา',
    category: 'database',
    price: 410,
    year: 2561,
  },
  {
    id: 5,
    title: 'เครือข่ายคอมพิวเตอร์เบื้องต้น',
    author: 'ปวีณา สุขเจริญ',
    category: 'network',
    price: 350,
    year: 2565,
  },
  {
    id: 6,
    title: 'การเขียนโปรแกรมเชิงวัตถุ',
    author: 'สิรินทร์ ใจงาม',
    category: 'programming',
    price: 300,
    year: 2563,
  },
  {
    id: 7,
    title: 'ความมั่นคงของระบบสารสนเทศ',
    author: 'อนุชา พรหมมา',
    category: 'security',
    price: 480,
    year: 2566,
  },
  {
    id: 8,
    title: 'การพัฒนาเว็บแอปพลิเคชัน',
    author: 'สิรินทร์ ใจงาม',
    category: 'programming',
    price: 420,
    year: 2566,
  },
  {
    id: 9,
    title: 'ปัญญาประดิษฐ์เบื้องต้น',
    author: 'ธนกฤต วงศ์เรือง',
    category: 'ai',
    price: 520,
    year: 2567,
  },
  {
    id: 10,
    title: 'การจัดการฐานข้อมูลไม่มีโครงสร้าง',
    author: 'อนุชา พรหมมา',
    category: 'database',
    price: 460,
    year: 2567,
  },
];
