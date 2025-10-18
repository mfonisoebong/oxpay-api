/*
  Warnings:

  - A unique constraint covering the columns `[trxId]` on the table `Transaction` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Transaction_trxId_key" ON "Transaction"("trxId");
