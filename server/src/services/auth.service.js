import { prisma } from "../lib/prisma.js";
import {
  generateRandomTokenBytes,
  getSessionExpiryDate,
  hashPassword,
  safeAuthError,
  sha256,
  verifyPassword,
} from "../utils/security.js";

export async function registerUser({ email, password }) {
  const existingUser = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (existingUser) {
    throw new Error("Email already in use ");
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      passwordHash,
    },
    select: {
      id: true,
      email: true,
      createdAt: true,
    },
  });

  return user;
}

export async function loginUser({ email, password, ipAddress, userAgent }) {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (!user) {
    throw new Error("AUTH_INVALID");
  }

  const isValid = await verifyPassword(user.passwordHash, password);

  if (!isValid) {
    throw new Error("AUTH_INVALID");
  }

  const rawSessionToken = generateRandomTokenBytes(32);
  const rawCsrfToken = generateRandomTokenBytes(32);

  const session = await prisma.session.create({
    data: {
      userId: user.id,
      sessionTokenHash: sha256(rawSessionToken),
      csrfTokenHash: sha256(rawCsrfToken),
      expiresAt: getSessionExpiryDate(),
      ipAddress,
      userAgent,
    },
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    session,
    rawSessionToken,
    rawCsrfToken,
  };
}

export async function getSessionByRawToken(rawSessionToken) {
  if (!rawSessionToken) return null;

  const sessionTokenHash = sha256(rawSessionToken);

  const session = await prisma.session.findFirst({
    where: {
      sessionTokenHash,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          isEmailVerified: true,
          role: true,
          createdAt: true,
        },
      },
    },
  });

  if (!session) return null;

  await prisma.session.update({
    where: { id: session.id },
    data: { lastSeenAt: new Date() },
  });

  return session;
}

export async function logoutByRawToken(rawSessionToken) {
  if (!rawSessionToken) return null;

  const sessionTokenHash = sha256(rawSessionToken);

  await prisma.session.updateMany({
    where: {
      sessionTokenHash,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}

export async function verifyCsrf(rawSessionToken, csrfToken) {
  if (!rawSessionToken || !csrfToken) return false;

  const sessionTokenHash = sha256(rawSessionToken);
  const csrfTokenHash = sha256(csrfToken);

  const session = await prisma.session.findFirst({
    where: {
      sessionTokenHash,
      csrfTokenHash,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
  });

  return !!session;
}

export async function rotateSession(oldRawSessionToken, ipAddress, userAgent) {
  const oldSession = await getSessionByRawToken(oldRawSessionToken);
  if (!oldSession) return null;

  await prisma.session.update({
    where: { id: oldSession.id },
    data: { revokedAt: new Date() },
  });

  const newRawSessionToken = generateRandomTokenBytes(32);
  const newCsrfToken = generateRandomTokenBytes(32);

  await prisma.session.create({
    data: {
      userId: oldSession.userId,
      sessionTokenHash: sha256(newRawSessionToken),
      csrfTokenHash: sha256(newCsrfToken),
      expiresAt: getSessionExpiryDate(),
      ipAddress,
      userAgent,
    },
  });

  return {
    rawSessionToken: newRawSessionToken,
    rawCsrfToken: newCsrfToken,
  };
}

export async function changePassword({
  userId,
  currentPassword,
  newPassword,
  currentRawSessionToken,
}) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const valid = await verifyPassword(user.passwordHash, currentPassword);
  if (!valid) {
    throw new Error("Current password is incorrect");
  }

  const newPasswordHash = await hashPassword(newPassword);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newPasswordHash },
    }),
    prisma.session.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    }),
  ]);
  return true;
}
