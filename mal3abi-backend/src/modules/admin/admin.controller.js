import { z } from "zod";
import {
  updateUserRole,
  adminListUsers,
  adminUpdateUser,
  adminUpdateUserStatus,
  adminDeleteUser,
  adminCreateUser,
} from "./admin.service.js";

const roleSchema = z.object({ role: z.enum(["admin", "manager", "player"]) });

const listSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(6),
  q: z.string().trim().optional(),
  role: z.enum(["admin", "manager", "player"]).optional(),
  isActive: z
    .string()
    .optional()
    .transform((v) => {
      if (v === undefined) return undefined;
      if (v === "true") return true;
      if (v === "false") return false;
      return undefined;
    }),
  sortBy: z.enum(["createdAt", "name"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
});

const createSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(8),
  role: z.enum(["admin", "manager", "player"]).optional(),
  businessName: z.string().optional(),
  license: z.string().optional(),
  subscriptionPlan: z.string().optional(),
  isActive: z.boolean().optional(),
});

const updateSchema = z.object({
  firstName: z.string().min(2).optional(),
  lastName: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  role: z.enum(["admin", "manager", "player"]).optional(),
  businessName: z.string().optional(),
  license: z.string().optional(),
  subscriptionPlan: z.string().optional(),
  isActive: z.boolean().optional(),
});

const statusSchema = z.object({ isActive: z.boolean() });

export async function listUsersController(req, res, next) {
  try {
    const params = listSchema.parse(req.query);
    const result = await adminListUsers(params);
    res.json(result);
  } catch (e) {
    next(e);
  }
}

export async function createUserController(req, res, next) {
  try {
    const data = createSchema.parse(req.body);
    const user = await adminCreateUser(data);
    res.status(201).json({ user });
  } catch (e) {
    next(e);
  }
}

export async function updateUserController(req, res, next) {
  try {
    const data = updateSchema.parse(req.body);

    // ✅ امنع manager يغير role
    if (req.user?.role !== "admin") {
      delete data.role;
      delete data.isActive; // لو عايز status بس للأدمن
    }

    const userId = req.params.id;
    const user = await adminUpdateUser(userId, data);
    res.json({ user });
  } catch (e) {
    next(e);
  }
}


export async function updateUserStatusController(req, res, next) {
  try {
    const data = statusSchema.parse(req.body);
    const userId = req.params.id;
    const user = await adminUpdateUserStatus(userId, data.isActive);
    res.json({ user });
  } catch (e) {
    next(e);
  }
}

export async function updateUserRoleController(req, res, next) {
  try {
    const data = roleSchema.parse(req.body);
    const userId = req.params.id;
    const updated = await updateUserRole(userId, data.role);
    res.json({ user: updated });
  } catch (e) {
    next(e);
  }
}

export async function deleteUserController(req, res, next) {
  try {
    const userId = req.params.id;
    const user = await adminDeleteUser(userId);
    res.json({ user });
  } catch (e) {
    next(e);
  }
}
