import prisma from "../../config/prisma.js";
import {ApiError} from "../../middlewares/error.middleware.js";
import type {schoolActor} from "../../middlewares/permission.middleware.js";
import {RoleRepository,details} from "./role.repository.js";
import type {SchoolTx} from "../../config/prisma.js";
import {requireLiveActor} from "../auth/auth.repository.js";

export type Actor=ReturnType<typeof schoolActor>;
export const forbid=()=>new ApiError(403,"Permission denied");
const reserved=new Set(["SUPER_ADMIN","SCHOOL_ADMIN","PRINCIPAL","TEACHER","ACCOUNTANT","RECEPTIONIST","STAFF","STUDENT","PARENT"]);
export function canDelegate(actor:Actor,key:string){
  return !/^(platform|super_admin|permission\.(create|delete|update))(\.|$)/i.test(key) && actor.permissions.includes(key);
}
export async function manage<T>(actor:Actor,fn:(tx:SchoolTx)=>Promise<T>){
  return prisma.$transaction(async tx=>{
    await tx.$queryRaw`SELECT id FROM School WHERE id=${actor.schoolId} FOR UPDATE`;
    await requireLiveActor(tx,actor);
    return fn(tx);
  },{isolationLevel:"Serializable"});
}
export async function assignable(tx:SchoolTx,a:Actor,id:number,edit=false){
  const role=await new RoleRepository().findById(id,a.schoolId,tx);
  if(!role || ["SUPER_ADMIN","SCHOOL_ADMIN"].includes(role.name.toUpperCase()) ||
    (edit && (role.isSystem || reserved.has(role.name.toUpperCase()) || a.roles.includes(role.name))) ||
    role.permissions.some(p=>!canDelegate(a,p.permission.key))) throw forbid();
  return role;
}
export class RoleService {
  private repo=new RoleRepository();
  list(a:Actor){return this.repo.findAllBySchool(a.schoolId)}
  async get(a:Actor,id:number){
    const role=await this.repo.findById(id,a.schoolId);
    if(!role) throw new ApiError(404,"Role not found");
    return role;
  }
  save(a:Actor,name:string,id?:number){
    if(reserved.has(name.trim().toUpperCase())) throw forbid();
    return manage(a,async tx=>{
      if(!id) return tx.role.create({data:{name,schoolId:a.schoolId}});
      await assignable(tx,a,id,true);
      return tx.role.update({where:{id,schoolId:a.schoolId},data:{name}});
    });
  }
  remove(a:Actor,id:number){
    return manage(a,async tx=>{
      await assignable(tx,a,id,true);
      if(await tx.userRole.count({where:{roleId:id}})) throw new ApiError(409,"Role in use");
      return tx.role.delete({where:{id,schoolId:a.schoolId}});
    });
  }
  grant(a:Actor,roleId:number,ids:number[]){
    return manage(a,async tx=>{
      await assignable(tx,a,roleId,true);
      const permissions=await tx.permission.findMany({where:{id:{in:ids}}});
      if(permissions.length!==new Set(ids).size || permissions.some(p=>!canDelegate(a,p.key))) throw forbid();
      await tx.rolePermission.createMany({data:permissions.map(p=>({roleId,permissionId:p.id})),skipDuplicates:true});
      return tx.role.findUniqueOrThrow({where:{id:roleId,schoolId:a.schoolId},include:details});
    });
  }
}
