import {peopleKeys} from "../people/permissions.js";
import {academicKeys} from "../academic/permissions.js";
import prisma, { type SchoolTx } from "../../config/prisma.js";
import { ApiError } from "../../middlewares/error.middleware.js";
import { audit, schoolLock } from "./school.repository.js";
import { insertSchool } from "./school.service.js";
import { issueLink } from "../auth/auth.service.js";
import { hashPassword } from "../../utils/password.js";
import { TokenUtil } from "../../utils/token.util.js";
import { sendEmail } from "../../utils/sendEmail.js";
import { initial } from "../subscription/subscription.service.js";
import type { admin, approval, request } from "./school.validation.js";
import type { z } from "zod";

const conflict = () => new ApiError(409, "Request already reviewed");
export function submit(data: z.infer<typeof request>) {
  return prisma.$transaction(
    async (tx) => {
      const existing = await tx.schoolRequest.findFirst({
        where: { email: data.email, status: "PENDING" },
      });
      if (existing) return;
      const row = await tx.schoolRequest.create({ data: { ...data, source: "WEB" } });
      await audit(tx, null, null, "request.submitted", "SchoolRequest", row.id);
    },
    { isolationLevel: "Serializable" },
  );
}
async function locked(tx: SchoolTx, id: number) {
  await tx.$queryRaw`SELECT id FROM SchoolRequest WHERE id=${id} FOR UPDATE`;
  const row = await tx.schoolRequest.findUnique({ where: { id } });
  if (!row) throw new ApiError(404, "Request not found");
  return row;
}
export function reject(actor: number, id: number, rejectionReason: string) {
  return prisma.$transaction(async (tx) => {
    const row = await locked(tx, id);
    if (row.status !== "PENDING") throw conflict();
    await audit(tx, actor, null, "request.rejected", "SchoolRequest", id);
    return tx.schoolRequest.update({
      where: { id },
      data: { status: "REJECTED", rejectionReason, reviewedById: actor, reviewedAt: new Date() },
    });
  });
}
export async function approve(actor: number, id: number, data: z.infer<typeof approval>) {
  const password = await hashPassword(TokenUtil.generate());
  const result = await prisma.$transaction(async (tx) => {
    const row = await locked(tx, id);
    if (row.status === "APPROVED" && row.schoolId) return { schoolId: row.schoolId };
    if (row.status !== "PENDING") throw conflict();
    const school = await insertSchool(tx, actor, {
      name: row.schoolName,
      email: row.email,
      phone: row.phone,
      code: data.code,
    });
    const schoolId = school.id;
    const userId = await provision(tx, actor, schoolId, data, password);
    await tx.school.update({ where: { id: schoolId }, data: { status: "ACTIVE" } });
    await initial(tx, actor, schoolId, data.planId, data.trial);
    await tx.schoolRequest.update({
      where: { id },
      data: { schoolId, status: "APPROVED", reviewedAt: new Date(), reviewedById: actor },
    });
    await audit(tx, actor, schoolId, "request.approved", "SchoolRequest", id, {
      userId,
      planId: data.planId,
    });
    return { schoolId, userId };
  });
  if (!result.userId) return { ...result, invitation: "UNCHANGED" };
  return { ...result, invitation: await invite(actor, result.schoolId, result.userId) };
}

// Additive bootstrap for brand-new schools only. Existing grants are never migrated here.
export const administratorKeys = [
  "school.read",
  "school.update",
  "subscription.read",
  "billing.read",
  "plan.read",
  "user.read",
  "user.create",
  "user.update",
  "user.delete",
  "user.status",
  "user.permissions.assign",
  "role.read",
  "role.create",
  "role.update",
  "role.delete",
  "role.assign",
  "role.permissions.assign",
  "permission.read",
  ...peopleKeys,
  ...academicKeys,
  "attendance.read",
  "attendance.mark",
  "fees.read",
  "fees.collect",
  "fees.refund",
  "report.read",
  "report.export",
  "receipt.read",
  "audit.read",
];
async function provision(
  tx: SchoolTx,
  actor: number,
  schoolId: number,
  input: z.infer<typeof admin>,
  password: string,
) {
  const { adminName: name, adminEmail: email } = input;
  const grants = [...new Set(input.adminPermissions)];
  if (grants.some((key) => !administratorKeys.includes(key)))
    throw new ApiError(400, "Unknown school permission");
  const admin = await tx.role.create({ data: { schoolId, name: "SCHOOL_ADMIN", isSystem: true } });
  await tx.role.createMany({
    data: ["PRINCIPAL", "ACCOUNTANT", "TEACHER", "STUDENT", "PARENT", "STAFF", "RECEPTIONIST"].map(
      (name) => ({ schoolId, name, isSystem: true }),
    ),
  });
  for (const key of grants) {
    const permission = await tx.permission.upsert({ where: { key }, update: {}, create: { key } });
    await tx.rolePermission.create({ data: { roleId: admin.id, permissionId: permission.id } });
  }
  const user = await tx.user.create({
    data: { schoolId, email, name, password, createdById: actor, isActive: false },
  });
  await tx.userRole.create({ data: { roleId: admin.id, userId: user.id } });
  await audit(tx, actor, schoolId, "admin.provisioned", "User", user.id, {
    roleId: admin.id,
    permissions: grants,
  });
  return user.id;
}
export async function invite(actor: number, schoolId: number, userId: number) {
  const { email, token, code } = await prisma.$transaction(async (tx) => {
    const school = await schoolLock(tx, schoolId);
    if (school.status === "BLOCKED") throw new ApiError(409, "School blocked");
    const user = await tx.user.findFirst({
      where: {
        id: userId,
        schoolId,
        isActive: false,
        emailVerified: false,
        isDeleted: false,
        roles: { some: { role: { schoolId, name: "SCHOOL_ADMIN", isSystem: true } } },
      },
    });
    if (!user?.email) throw new ApiError(404, "Pending administrator not found");
    await audit(tx, actor, schoolId, "invitation.issued", "User", userId);
    await tx.token.updateMany({
      where: { userId, type: "VERIFY_EMAIL", isUsed: false },
      data: { isRevoked: true },
    });
    return { email: user.email, token: await issueLink(tx, userId, "SET_PASSWORD"), code: school.code };
  });
  let status = "SENT";
  try {
    const url = new URL("/user-email-verify/" + token, process.env.FRONTEND_URL);
    await sendEmail({
      email,
      subject: "School administrator invitation",
      html:
        "School code " +
        code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") +
        '<br><a href="' +
        url.href +
        '">Set password</a>',
    });
  } catch {
    status = "FAILED";
  }
  await prisma.$transaction((tx) => audit(tx, actor, schoolId, "invitation." + status, "User", userId));
  return status;
}

export async function firstAdmin(actor: number, schoolId: number, input: z.infer<typeof admin>) {
  const password = await hashPassword(TokenUtil.generate());
  const userId = await prisma.$transaction(async (tx) => {
    const school = await schoolLock(tx, schoolId);
    if (
      school.status === "BLOCKED" ||
      (await tx.user.count({ where: { schoolId } })) ||
      (await tx.role.count({ where: { schoolId } }))
    )
      throw new ApiError(409, "School already provisioned or blocked");
    return provision(tx, actor, schoolId, input, password);
  });
  return { userId, invitation: await invite(actor, schoolId, userId) };
}
