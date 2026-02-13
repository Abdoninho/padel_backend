import { registerSchema, loginSchema } from "./auth.validation.js";
import { register, login, me } from "./auth.service.js";

export async function registerController(req, res, next) {
  try {
    const data = registerSchema.parse(req.body);
    const result = await register(data);
    return res.status(201).json(result);
  } catch (e) {
    next(e);
  }
}

export async function loginController(req, res, next) {
  try {
    const data = loginSchema.parse(req.body);
    const result = await login(data.email, data.password);
    return res.json(result);
  } catch (e) {
    next(e);
  }
}

export async function meController(req, res, next) {
  try {
    const user = await me(req.user.id);
    return res.json({ user });
  } catch (e) {
    next(e);
  }
}
