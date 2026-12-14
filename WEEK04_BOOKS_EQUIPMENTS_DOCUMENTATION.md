# โปรเจคแยก: `04-only-books-equipments-prisma` (Prisma เฉพาะ `books` และ `equipments` บนฐาน `books_db_week04`)

โปรเจคนี้ถูกสร้างที่ `C:\BackendVer1\04-only-books-equipments-prisma\` โดย:
- **ใช้ Prisma ORM 7.10.1 + MySQL (`books_db_week04`)** เฉพาะโมดูล **`books`** และ **`equipments`**
- **อ้างอิงโครงสร้างแบบ `03-Pipe-Validation-Zod` (หน่วยความจำ + `ZodValidationPipe`)** สำหรับโมดูล **`menus`**, **`bookings`** และ **`demo`**

---

## 1. การแบ่งส่วนการเก็บข้อมูล

| โมดูล | แหล่งเก็บข้อมูล | รายละเอียด |
| :--- | :--- | :--- |
| **`books`** (`/v1/books`) | MySQL (`books_db_week04.books`) | `isbn @unique`, `stock @default(0)`, `price Decimal(10, 2)`, แปลง `P2002`→`409`, `P2025`→`404` |
| **`equipments`** (`/v1/equipments`) | MySQL (`books_db_week04.equipments`) | `assetCode @unique`, `stock @default(0)`, `pricePerDay Decimal(10, 2)`, `POST /:id/borrow` แบบ atomic `stock > 0` |
| **`menus`** (`/v1/menus`) | อาเรย์ในหน่วยความจำ (Lab 03) | ใช้ `ZodValidationPipe` + กฎ `.refine()` `drink`/`dessert` ต้อง `spicyLevel = 0` |
| **`bookings`** (`/v1/bookings`) | อาเรย์ในหน่วยความจำ (Lab 03) | ใช้ `ZodValidationPipe` + ตรวจวันปฏิทินจริง + กฎ `.refine()` `startHour + hours <= 20` |
| **`demo`** (`/demo/types/:id`) | ไม่มีฐานข้อมูล | ทดสอบชนิด `@Param`, `@Query`, `@Headers` |

---

## 2. การเตรียมฐานข้อมูล `books_db_week04` ใน MySQL80

เนื่องจากบัญชี `books_dev` เดิมมีสิทธิ์เฉพาะฐาน `books_db` จึงต้องสร้างฐาน `books_db_week04` และให้สิทธิ์ด้วยบัญชี `root` ก่อนรัน Migration:

```sql
CREATE DATABASE IF NOT EXISTS books_db_week04
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
GRANT ALL PRIVILEGES ON books_db_week04.* TO 'books_dev'@'127.0.0.1';
GRANT ALL PRIVILEGES ON books_db_week04.* TO 'books_dev'@'localhost';
FLUSH PRIVILEGES;
```

จากนั้นรัน Migration และ Seed ลงฐาน `books_db_week04`:

```bash
cd C:\BackendVer1\04-only-books-equipments-prisma
npx prisma migrate deploy
npx prisma generate
npx prisma db seed
```

ไฟล์ `.env` ถูกตั้งค่าไว้แล้วเป็น:
```env
DATABASE_URL="mysql://books_dev:local_dev_pass@127.0.0.1:3306/books_db_week04"
```

---

## 3. การตรวจสอบ Build, Lint และ Tests

```bash
cd C:\BackendVer1\04-only-books-equipments-prisma
npm run build
npm run lint
npm test
npm run test:e2e
```
