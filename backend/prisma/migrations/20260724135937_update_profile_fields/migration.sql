/*
  Warnings:

  - You are about to drop the column `city` on the `profiles` table. All the data in the column will be lost.
  - You are about to drop the column `country` on the `profiles` table. All the data in the column will be lost.
  - You are about to alter the column `firstName` on the `profiles` table. The data in that column could be lost. The data in that column will be cast from `VarChar(100)` to `VarChar(50)`.
  - You are about to alter the column `lastName` on the `profiles` table. The data in that column could be lost. The data in that column will be cast from `VarChar(100)` to `VarChar(50)`.
  - You are about to alter the column `bio` on the `profiles` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(500)`.

*/
-- AlterTable
ALTER TABLE "profiles" DROP COLUMN "city",
DROP COLUMN "country",
ADD COLUMN     "address" VARCHAR(255),
ADD COLUMN     "dateOfBirth" DATE,
ADD COLUMN     "gender" VARCHAR(20),
ADD COLUMN     "timeZone" VARCHAR(100),
ALTER COLUMN "firstName" SET DATA TYPE VARCHAR(50),
ALTER COLUMN "lastName" SET DATA TYPE VARCHAR(50),
ALTER COLUMN "bio" SET DATA TYPE VARCHAR(500);
