import * as a from "./core.js";
import { issueLink } from "../auth/auth.service.js";
import { assignable } from "../role/role.service.js";
import { target } from "../user/user.service.js";
import { hashPassword } from "../../utils/password.js";
import { TokenUtil } from "../../utils/token.util.js";
type Role = "TEACHER" | "STAFF" | "STUDENT" | "PARENT";
type Input = { userId?: number; name?: string; email?: string; mobile?: string; invite: boolean };
async function queue(c: a.Ctx, userId: number, email: string) {
  const token = await issueLink(c.tx, userId, "SET_PASSWORD");
  c.outbox.push({ userId, email, token });
  await a.event(c, "User", userId, "invite");
}
export async function provision(c: a.Ctx, roleName: Role, data: Input) {
  const { schoolId, tx } = c;
  const { userId, name, email, mobile, invite } = data;
  if (userId) {
    a.allow(c, "user.read");
    a.invalid(name || email || mobile || invite, "Existing accounts use userId only");
    const user = a.requireRow(
      await tx.user.findFirst({
        where: {
          id: userId,
          schoolId,
          isDeleted: false,
          teacher: null,
          staff: null,
          student: null,
          parent: null,
          roles: {
            some: { role: { schoolId, name: roleName, isSystem: true } },
            every: { role: { schoolId, name: roleName } },
          },
        },
        select: { id: true, mobile: true },
      }),
    );
    await target(tx, c.actor, user.id);
    return user;
  }
  a.allow(c, "user.create");
  a.allow(c, "role.assign");
  a.invalid(
    !name || (!mobile && !email) || (invite && !email),
    "Supply a name and a mobile number or email. Invitations require email.",
  );
  const role = a.requireRow(
    await tx.role.findFirst({ where: { schoolId, isSystem: true, name: roleName } }),
  );
  await assignable(tx, c.actor, role.id);
  const password = await hashPassword(TokenUtil.generate());
  const user = await tx.user.create({
    data: {
      schoolId,
      name: a.name.parse(name),
      email,
      mobile,
      password,
      isActive: false,
      createdById: c.userId,
    },
    select: { id: true, mobile: true },
  });
  await tx.userRole.create({ data: { roleId: role.id, userId: user.id } });
  await a.event(c, "User", user.id, "provision", { roleId: role.id });
  if (invite && email) await queue(c, user.id, email);
  return user;
}
export async function retry(c: a.Ctx, userId: number, name: Role, email?: string) {
  a.allow(c, "user.create");
  a.allow(c, "role.assign");
  const { tx, schoolId } = c;
  await target(tx, c.actor, userId);
  const user = a.requireRow(
    await tx.user.findFirst({
      where: {
        schoolId,
        id: userId,
        isDeleted: false,
        roles: {
          some: { role: { name, schoolId, isSystem: true } },
          every: { role: { name, schoolId } },
        },
      },
      select: { email: true, emailVerified: true, isActive: true },
    }),
  );
  a.conflict(email && user.email && email !== user.email, "Identity mismatch");
  if (user.emailVerified || user.isActive) return { userId, issued: false };
  if (!user.email && email) await tx.user.update({ where: { schoolId, id: userId }, data: { email } });
  const address = a.email.parse(user.email ?? email);
  await queue(c, userId, address);
  return { userId, issued: true };
}
export async function rename(c: a.Ctx, id: number, name: string) {
  a.allow(c, "user.update");
  await target(c.tx, c.actor, id);
  await c.tx.user.update({ where: { schoolId: c.schoolId, id }, data: { name } });
}
export async function status(c: a.Ctx, id: number, isActive: boolean) {
  a.allow(c, "user.status");
  await target(c.tx, c.actor, id);
  const { tx, schoolId } = c;
  const user = a.requireRow(
    await tx.user.findFirst({
      where: { schoolId, id, isDeleted: false },
      select: { emailVerified: true },
    }),
  );
  if (!isActive)
    await tx.token.updateMany({ where: { userId: id, isRevoked: false }, data: { isRevoked: true } });
  await tx.user.update({ where: { schoolId, id }, data: { isActive: isActive && user.emailVerified } });
  await a.event(c, "User", id, "status", { active: isActive && user.emailVerified });
}
