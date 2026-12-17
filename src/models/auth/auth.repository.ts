import {ApiError} from "../../middlewares/error.middleware.js";
import type { Prisma } from "../../generated/prisma/index.js";
import prisma from "../../config/prisma.js";

export const profile = {
 teacher:{select:{status:true,deletedAt:true}},staff:{select:{status:true,deletedAt:true}},student:{select:{isActive:true,isDeleted:true}},
  school:{select:{name:true,status:true,deletedAt:true,subscriptions:{
    where:{status:{in:["ACTIVE","TRIAL"]}},select:{startDate:true,endDate:true}
  }}},
  roles:{include:{role:{include:{permissions:{include:{permission:true}}}}}},
  userPermissions:{include:{permission:true}}
} satisfies Prisma.UserInclude;
export type Account = Prisma.UserGetPayload<{include:typeof profile}>;

const legacyKeys:Record<string,string>={ASSIGN_ROLE:"role.assign",DELETE_ROLE:"role.delete",EXPORT_REPORT:"report.export",MARK_ATTENDANCE:"attendance.mark",UPDATE_PERMISSION:"permission.update",DELETE_PERMISSION:"permission.delete"};
function canonical(key:string){return Object.prototype.hasOwnProperty.call(legacyKeys,key)?legacyKeys[key]:key}
export function effectivePermissions(inherited:string[], overrides:{key:string;granted:boolean}[]){
  const keys=new Set(inherited.map(canonical));
  for(const p of overrides) if(p.granted) keys.add(canonical(p.key));
  for(const p of overrides) if(!p.granted) keys.delete(canonical(p.key));
  return [...keys];
}
export function identity(u:Account, now=new Date()){
  if(u.suspendedAt || !u.isActive || u.isDeleted || (u.email && !u.emailVerified) ||
    (u.lockedUntil && u.lockedUntil>now)) return null;
  if([u.teacher,u.staff].some(e=>e&&(e.deletedAt||e.status!=="ACTIVE"))|| (u.student&&(!u.student.isActive||u.student.isDeleted)))return null;
  const linked=u.roles.map(r=>r.role);
  if(linked.some(r=>r.schoolId!==u.schoolId)) return null;
  const roles=linked.map(r=>r.name);
  if(u.schoolId===null){
    if(!linked.some(r=>r.name==="SUPER_ADMIN" && r.isSystem)) return null;
  } else if(roles.includes("SUPER_ADMIN") || !u.school || u.school.deletedAt || u.school.status!=="ACTIVE" ||
    !u.school.subscriptions.some(s=>s.startDate<=now && now<s.endDate)) return null;
  const permissions=effectivePermissions(linked.flatMap(r=>r.permissions.map(p=>p.permission.key)),
    u.userPermissions.map(p=>({key:p.permission.key,granted:p.granted})));
  return {id:u.id,userId:u.id,name:u.name,email:u.email,mobile:u.mobile,schoolId:u.schoolId,
    schoolName:u.school?.name??null,roles,permissions,mustChangePassword:u.mustChangePassword};
}
export type Principal=NonNullable<ReturnType<typeof identity>>;
/** Recheck after acquiring the school lock. A changed role can change record scope
 * even when all original permission keys remain granted. */
export async function requireLiveActor(tx:import("../../config/prisma.js").SchoolTx, actor:Principal & {schoolId:number}) {
  const row=await tx.user.findFirst({where:{id:actor.id,schoolId:actor.schoolId},include:profile});
  const live=row && identity(row);
  if(!live || live.mustChangePassword || actor.permissions.some(k=>!live.permissions.includes(k)) ||
    live.roles.length!==actor.roles.length || live.roles.some(role=>!actor.roles.includes(role)))
    throw new ApiError(403,"Permission denied");
}
export const AuthRepository = {
  async session(userId:number,id:number){
    const record=await prisma.token.findFirst({where:{id,userId,type:"REFRESH",isUsed:false,isRevoked:false,
      expiresAt:{gt:new Date()}},include:{user:{include:profile}}});
    return record && identity(record.user);
  },
  async resolve(schoolCode:string | undefined, platform:boolean) {
    if(platform) return schoolCode ? undefined : null;
    if(!schoolCode) return undefined;
    const school=await prisma.school.findUnique({where:{code:schoolCode},select:{id:true}});
    return school?.id;
  }
};
