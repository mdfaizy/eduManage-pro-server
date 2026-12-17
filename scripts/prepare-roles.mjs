// Explicit library only. No client creation or automatic invocation.
// The caller supplies a reviewed catalog, an existing tenant or null and a transaction.
const schoolRoles = new Set([
  "SCHOOL_ADMIN", "PRINCIPAL", "TEACHER", "ACCOUNTANT", "RECEPTIONIST", "STAFF", "STUDENT", "PARENT"
]);

export async function prepareRoles(tx, schoolId, grants) {
  if (schoolId !== null) {
    if (!Number.isSafeInteger(schoolId) || schoolId <= 0) throw new Error("Invalid school");
    await tx.school.findUniqueOrThrow({where:{id:schoolId, deletedAt:null}});
  }
  for (const [name, keys] of Object.entries(grants)) {
    if (schoolId === null ? name !== "SUPER_ADMIN" : !schoolRoles.has(name)) {
      throw new Error("Role outside approved scope");
    }
    const existing = await tx.role.findFirst({where:{name,schoolId}});
    if (existing && (!existing.isSystem || existing.name !== name)) {
      throw new Error("Review existing role ownership before provisioning");
    }
    const role = existing ?? await tx.role.create({data:{schoolId,name,isSystem:true}});
    for (const key of new Set(keys)) {
      if (!/^[a-z][a-zA-Z0-9]*(\.[a-zA-Z0-9]+)+$/.test(key) ||
         (schoolId !== null && /^(platform\.|permission\.(create|delete|update)$)/.test(key))) {
        throw new Error("Review permission scope");
      }
      const permission=await tx.permission.upsert({where:{key},create:{key},update:{}});
      const pair={roleId:role.id,permissionId:permission.id};
      await tx.rolePermission.upsert({where:{roleId_permissionId:pair},create:pair,update:{}});
    }
  }
}
