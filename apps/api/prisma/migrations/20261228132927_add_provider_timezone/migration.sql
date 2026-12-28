/*
  Warnings:

  - Added the required column `timeZone` to the `Provider` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Provider" ADD COLUMN "timeZone" TEXT NOT NULL DEFAULT 'UTC';
ALTER TABLE "Provider" ALTER COLUMN "timeZone" DROP DEFAULT;