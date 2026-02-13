// what does this file do?
// This file contains repository functions for user-related database operations.
import { prisma } from "../db/prisma.js";


const userSelect = {
  id: true,
  email: true,
  role: true,
  firstName: true,
  lastName: true,
  phone: true,
  businessName: true,
  license: true,
  subscriptionPlan: true,
  isActive: true,
  createdAt: true,
};

export function findByEmail(email) {
  return prisma.user.findUnique({ where: { email: email.toLowerCase() } });
}

export function findById(id) {
  return prisma.user.findUnique({ where: { id } });
}


export function createUser(data) {
  return prisma.user.create({
    data: {
      ...data,
      email: data.email.toLowerCase(),
    },
    select: userSelect,// return only selected fields
  });
}

export function updateRoleById(id, role) {
  return prisma.user.update({
    where: { id },
    data: { role },
    select: userSelect,
  });
}


export function updateUserById(id , data){
  const update = { ...data};
  if(update.email){
    update.email = update.email.toLowerCase();
  }// normalize email

  return prisma.user.update({
    where: { id },
    data: update,
    select: userSelect,
  })
  
}

export function deleteUserById(id){
  return prisma.user.delete({
    where:{id},
    select: userSelect,
  })

}


export async function listUsers({
  page = 1,
  limit = 6,
  q,
  role,
  isActive,
  sortBy = "createdAt", // createdAt | name
  order = "desc",       // asc | desc
}) {
  const skip = (page - 1) * limit;

  const where = {
    ...(role ? { role } : {}),
    ...(typeof isActive === "boolean" ? { isActive } : {}),
    ...(q
      ? {
          OR: [
            { firstName: { contains: q, mode: "insensitive" } },
            { lastName: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { phone: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const orderBy =
    sortBy === "name"
      ? [{ firstName: order }, { lastName: order }]
      : [{ createdAt: order }];

  const [total, users, roleGroups, activeCount, inactiveCount] = await prisma.$transaction([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      select: userSelect,
    }),
    prisma.user.groupBy({
      by: ["role"],
      _count: { role: true },
    }),
    prisma.user.count({ where: { ...where, isActive: true } }),
    prisma.user.count({ where: { ...where, isActive: false } }),
  ]);

  const counters = { admin: 0, manager: 0, player: 0, active: activeCount, inactive: inactiveCount };
  for (const g of roleGroups) counters[g.role] = g._count.role;

  return {
    data: users,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    counters,
  };
}