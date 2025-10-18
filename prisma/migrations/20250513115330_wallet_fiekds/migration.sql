/*
  Warnings:

  - A unique constraint covering the columns `[quidaxId]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[walletId]` on the table `Wallet` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "WalletProvider" AS ENUM ('QUIDAX', 'PROVIDUS');

-- CreateEnum
CREATE TYPE "WalletType" AS ENUM ('BANK', 'CRYPTO');

-- AlterTable
ALTER TABLE "Wallet" ADD COLUMN     "provider" "WalletProvider" NOT NULL DEFAULT 'QUIDAX',
ADD COLUMN     "type" "WalletType" NOT NULL DEFAULT 'CRYPTO';

-- CreateIndex
CREATE UNIQUE INDEX "User_quidaxId_key" ON "User"("quidaxId");

-- CreateIndex
CREATE UNIQUE INDEX "Wallet_walletId_key" ON "Wallet"("walletId");
