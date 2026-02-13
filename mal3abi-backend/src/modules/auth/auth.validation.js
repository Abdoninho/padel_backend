import { z } from "zod";

export const registerSchema = z
  .object({
    firstName: z.string().min(2),
    lastName: z.string().min(2),
    email: z.string().email(),
    phone: z.string().optional(),
    password: z.string().min(8),

    // ✅ public register: ممنوع admin
    role: z.enum(["manager", "player"]).optional(),

    businessName: z.string().optional(),
    license: z.string().optional(),
    subscriptionPlan: z.enum(["starter", "pro", "enterprise"]).optional(),
  })
  .superRefine((data, ctx) => {
    // ✅ لو manager لازم بياناته
    if (data.role === "manager") {
      if (!data.businessName) {
        ctx.addIssue({
          code: "custom",
          path: ["businessName"],
          message: "businessName is required for manager",
        });
      }
      if (!data.license) {
        ctx.addIssue({
          code: "custom",
          path: ["license"],
          message: "license is required for manager",
        });
      }
      if (!data.subscriptionPlan) {
        ctx.addIssue({
          code: "custom",
          path: ["subscriptionPlan"],
          message: "subscriptionPlan is required for manager",
        });
      }
    }
  });

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
