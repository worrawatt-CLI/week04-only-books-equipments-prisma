-- AlterTable
ALTER TABLE `books`
    ADD COLUMN `isbn` VARCHAR(17) NULL,
    ADD COLUMN `stock` INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `equipments`
    ADD COLUMN `assetCode` VARCHAR(20) NULL,
    ADD COLUMN `stock` INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE UNIQUE INDEX `books_isbn_key` ON `books`(`isbn`);

-- CreateIndex
CREATE UNIQUE INDEX `equipments_assetCode_key` ON `equipments`(`assetCode`);
