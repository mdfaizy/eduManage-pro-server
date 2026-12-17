import { logFailure } from "./diagnostics.js";
import prisma from "../config/prisma.js";

export const cleanupExpiredTokens = async () => {
  try {
    const result = await prisma.token.deleteMany({
      where: {
        expiresAt: { lt: new Date() },
      },
    });

    console.log(`🧹 Deleted ${result.count} expired tokens`);
  } catch (err) {
    logFailure("❌ Token cleanup failed:", err);
  }
};
