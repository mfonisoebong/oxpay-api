/*
  Warnings:

  - You are about to drop the column `submission_file` on the `KycFinalSubmission` table. All the data in the column will be lost.
  - Added the required column `submissionFile` to the `KycFinalSubmission` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "KycFinalSubmission" DROP COLUMN "submission_file",
ADD COLUMN     "submissionFile" TEXT NOT NULL;
