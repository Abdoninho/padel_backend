import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import { requireRole } from "../../middleware/requireRole.js";
import {
  updateUserRoleController,
  listUsersController,
  updateUserController,
  updateUserStatusController,
  deleteUserController,
  createUserController,
} from "./admin.controller.js";



export const adminRouter = Router();// Create a router for admin-related routes


adminRouter.patch("/users/:id/role", requireAuth, requireRole("admin"), updateUserRoleController);
adminRouter.get("/users", requireAuth, requireRole("admin", "manager"), listUsersController);
adminRouter.patch("/users/:id", requireAuth, requireRole("admin", "manager"), updateUserController);
adminRouter.patch("/users/:id/status", requireAuth, requireRole("admin"), updateUserStatusController);
adminRouter.delete("/users/:id", requireAuth, requireRole("admin"), deleteUserController);
adminRouter.post("/users", requireAuth, requireRole("admin"), createUserController);
