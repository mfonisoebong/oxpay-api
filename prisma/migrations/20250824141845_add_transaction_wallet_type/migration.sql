-- CreateEnum
CREATE TYPE "TransactionWalletType" AS ENUM ('CRYPTO', 'FIAT');

-- AlterTable
ALTER TABLE "Transaction" ADD COLUMN     "wallet" "TransactionWalletType" NOT NULL DEFAULT 'CRYPTO';
