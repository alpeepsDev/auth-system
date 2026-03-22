import crypto from "crypto";
import argon2 from "argon2";

export function generateRandomTokenBytes(bytes = 32) {
  return crypto.randomBytes(bytes).toString("hex");
}

export function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export async function hashPassword(password) {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
}

export async function verifyPassword(hash, password) {
  if (!hash || typeof hash !== "string") {
    return false;
  } 

  if (!hash.startsWith("$argon2")) {
    return false;
  }
  
  return argon2.verify(hash, password);
}

export function getSessionExpiryDate() {
  const days = Number(process.env.SESSION_TTL_DAYS);
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

export function safeAuthError() {
  return { message: "Invalid Email or Password" };
}
