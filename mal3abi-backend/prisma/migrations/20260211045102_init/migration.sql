-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('admin', 'manager', 'player');

-- CreateEnum
CREATE TYPE "SportType" AS ENUM ('PADEL', 'TENNIS', 'FOOTBALL');

-- CreateEnum
CREATE TYPE "CourtStatus" AS ENUM ('active', 'inactive', 'maintenance');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "password" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'player',
    "businessName" TEXT,
    "license" TEXT,
    "subscriptionPlan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Court" (
    "id" TEXT NOT NULL,
    "nameAr" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "sportType" "SportType" NOT NULL DEFAULT 'PADEL',
    "descriptionAr" TEXT,
    "descriptionEn" TEXT,
    "cityAr" TEXT NOT NULL,
    "cityEn" TEXT NOT NULL,
    "addressAr" TEXT NOT NULL,
    "addressEn" TEXT NOT NULL,
    "detailedAddressAr" TEXT,
    "detailedAddressEn" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "priceDay" DECIMAL(10,2) NOT NULL,
    "priceNight" DECIMAL(10,2) NOT NULL,
    "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" "CourtStatus" NOT NULL DEFAULT 'active',
    "openTime" TEXT NOT NULL,
    "closeTime" TEXT NOT NULL,
    "managerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Court_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Court_managerId_idx" ON "Court"("managerId");

-- AddForeignKey
ALTER TABLE "Court" ADD CONSTRAINT "Court_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
