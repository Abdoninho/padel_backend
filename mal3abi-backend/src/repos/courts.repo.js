import { prisma } from "../db/prisma.js";
import { Prisma } from "@prisma/client";

const toDecimal = (v) => {
  if (v === undefined || v === null) return v;
  try {
    return new Prisma.Decimal(v);
  } catch {
    return v;
  }
};

const buildWhere = (filters = {}) => {
  const {
    q,
    city,
    sportType,
    status,
    managerId,
    minPriceDay,
    maxPriceDay,
    minPriceNight,
    maxPriceNight,
  } = filters;

  const where = {
    ...(sportType ? { sportType } : {}),
    ...(status ? { status } : {}),
    ...(managerId ? { managerId } : {}),
  };

  // search across bilingual fields
  if (q) {
    where.OR = [
      { nameAr: { contains: q, mode: "insensitive" } },
      { nameEn: { contains: q, mode: "insensitive" } },
      { cityAr: { contains: q, mode: "insensitive" } },
      { cityEn: { contains: q, mode: "insensitive" } },
      { addressAr: { contains: q, mode: "insensitive" } },
      { addressEn: { contains: q, mode: "insensitive" } },
    ];
  }

  // city filter matches both ar/en
  if (city) {
    where.AND = where.AND || [];
    where.AND.push({
      OR: [
        { cityAr: { contains: city, mode: "insensitive" } },
        { cityEn: { contains: city, mode: "insensitive" } },
      ],
    });
  }

  // price filters
  if (
    minPriceDay !== undefined ||
    maxPriceDay !== undefined ||
    minPriceNight !== undefined ||
    maxPriceNight !== undefined
  ) {
    where.AND = where.AND || [];

    if (minPriceDay !== undefined || maxPriceDay !== undefined) {
      where.AND.push({
        priceDay: {
          ...(minPriceDay !== undefined ? { gte: toDecimal(minPriceDay) } : {}),
          ...(maxPriceDay !== undefined ? { lte: toDecimal(maxPriceDay) } : {}),
        },
      });
    }

    if (minPriceNight !== undefined || maxPriceNight !== undefined) {
      where.AND.push({
        priceNight: {
          ...(minPriceNight !== undefined ? { gte: toDecimal(minPriceNight) } : {}),
          ...(maxPriceNight !== undefined ? { lte: toDecimal(maxPriceNight) } : {}),
        },
      });
    }
  }

  return where;
};

export function createCourt(data) {
  return prisma.court.create({
    data: {
      ...data,
      priceDay: toDecimal(data.priceDay),
      priceNight: toDecimal(data.priceNight),
      images: data.images ?? [],
    },
  });
}

export function getCourtById(id) {
  return prisma.court.findUnique({ where: { id } });
}

export function listCourts({
  skip = 0,
  take = 20,
  sortBy = "createdAt",
  sortOrder = "desc",
  ...filters
}) {
  const where = buildWhere(filters);

  const allowedSort = new Set(["createdAt", "priceDay", "priceNight", "nameEn", "nameAr", "status"]);
  const orderByField = allowedSort.has(sortBy) ? sortBy : "createdAt";
  const orderBy = { [orderByField]: sortOrder === "asc" ? "asc" : "desc" };

  return prisma.court.findMany({
    where,
    orderBy,
    skip,
    take,
  });
}

export function countCourts(filters) {
  const where = buildWhere(filters);
  return prisma.court.count({ where });
}

export function updateCourt(id, data) {
  return prisma.court.update({
    where: { id },
    data: {
      ...data,
      ...(data.priceDay !== undefined ? { priceDay: toDecimal(data.priceDay) } : {}),
      ...(data.priceNight !== undefined ? { priceNight: toDecimal(data.priceNight) } : {}),
      ...(data.images !== undefined ? { images: data.images } : {}),
    },
  });
}

export function addCourtImages(id, urls) {
  return prisma.court.update({
    where: { id },
    data: { images: { push: urls } },
  });
}

// soft delete => inactive
export function softDeleteCourt(id) {
  return prisma.court.update({
    where: { id },
    data: { status: "inactive" },
  });
}
