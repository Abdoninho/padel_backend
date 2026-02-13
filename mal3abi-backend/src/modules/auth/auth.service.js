//what does this file do?
import { hashPassword, verifyPassword } from "../../utils/hash.js";
import { signAccessToken } from "../../utils/jwt.js";
import { findByEmail, createUser, findById } from "../../repos/users.repo.js";

export async function register(payload) {
  const exists = await findByEmail(payload.email);
  if (exists) {
    const err = new Error("Email already in use");
    err.status = 409;
    throw err;
  }

  const passwordHash = await hashPassword(payload.password);

  const user = await createUser({
    firstName: payload.firstName,
    lastName: payload.lastName,
    email: payload.email,
    phone: payload.phone,
    password: passwordHash,
    role: payload.role || "player",
    businessName: payload.businessName,
    license: payload.license,
    subscriptionPlan: payload.subscriptionPlan,
  });

  const accessToken = signAccessToken({ sub: user.id, role: user.role });

  return { user, accessToken };
}

export async function login(email, password) {
  const userFull = await findByEmail(email);
  if (!userFull) {
    const err = new Error("Invalid credentials");
    err.status = 401;
    throw err;
  }

  const ok = await verifyPassword(password, userFull.password);
  if (!ok) {
    const err = new Error("Invalid credentials");
    err.status = 401;
    throw err;
  }

  const accessToken = signAccessToken({ sub: userFull.id, role: userFull.role });

  return {
    accessToken,
    user: {
      id: userFull.id,
      email: userFull.email,
      role: userFull.role,
      firstName: userFull.firstName,
      lastName: userFull.lastName,
      phone: userFull.phone,
      createdAt: userFull.createdAt,
    },
  };
}

export async function me(userId) {
  const u = await findById(userId);
  if (!u) {
    const err = new Error("User not found");
    err.status = 404;
    throw err;
  }
  return {
    id: u.id,
    email: u.email,
    role: u.role,
    firstName: u.firstName,
    lastName: u.lastName,
    phone: u.phone,
    createdAt: u.createdAt,
  };
}
