/*
  Warnings:

  - You are about to drop the column `benchmark` on the `AppSettings` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "AppSettings" DROP COLUMN "benchmark",
ADD COLUMN     "buyBenchmark" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "sellBenchmark" DOUBLE PRECISION NOT NULL DEFAULT 0;
