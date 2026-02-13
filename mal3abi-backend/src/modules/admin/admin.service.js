import { hashPassword } from "../../utils/hash.js";
import { findByEmail, createUser, listUsers, updateUserById, deleteUserById, updateRoleById } from "../../repos/users.repo.js";

export async function adminListUsers(params) {
  return listUsers(params);
}

export async function adminCreateUser(data) {
  const exists = await findByEmail(data.email);
  if (exists) {
    const err = new Error("Email already in use");
    err.status = 409;
    throw err;
  }

  const passwordHash = await hashPassword(data.password);

  return createUser({
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    phone: data.phone,
    password: passwordHash,
    role: data.role || "player",
    businessName: data.businessName,
    license: data.license,
    subscriptionPlan: data.subscriptionPlan,
    isActive: data.isActive ?? true,
  });
}

export async function adminUpdateUser(userId, data) {
  return updateUserById(userId, data);
}

export async function adminUpdateUserStatus(userId, isActive) {
  return updateUserById(userId, { isActive });
}

export async function adminDeleteUser(userId) {
  return deleteUserById(userId);
}

export async function updateUserRole(userId, role) {
  return updateRoleById(userId, role);
}
