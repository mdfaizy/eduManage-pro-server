import prisma from "../../config/prisma.js";
import type {SchoolTx} from "../../config/prisma.js";
import {hashPassword} from "../../utils/password.js";
import {TokenUtil} from "../../utils/token.util.js";
import {sendEmail} from "../../utils/sendEmail.js";
import {ApiError} from "../../middlewares/error.middleware.js";
import {issueLink} from "../auth/auth.service.js";
import {assignable,canDelegate,forbid,manage,type Actor} from "../role/role.service.js";
import {publicUser,UserRepository} from "./user.repository.js";
import {override} from "./user-permission.repository.js";

export async function target(tx:SchoolTx,a:Actor,id:number){
  const user=await tx.user.findUnique({where:{id,schoolId:a.schoolId,isDeleted:false},
    include:{roles:{include:{role:{include:{permissions:{include:{permission:true}}}}}},
      userPermissions:{include:{permission:true}}}});
  if(!user) throw new ApiError(404,"User not found");
  if(id===a.id || user.roles.some(r=>r.role.schoolId!==a.schoolId ||
      ["SCHOOL_ADMIN","SUPER_ADMIN"].includes(r.role.name) ||
      r.role.permissions.some(p=>!canDelegate(a,p.permission.key))) ||
      user.userPermissions.some(p=>p.granted&&!canDelegate(a,p.permission.key))) throw forbid();
}
export class UserService {
  list=new UserRepository().list;
  async get(a:Actor,id:number){
    const user=await prisma.user.findUnique({where:{id,schoolId:a.schoolId,isDeleted:false},select:publicUser});
    if(!user) throw new ApiError(404,"User not found");
    return user;
  }
  async invite(a:Actor,data:{name:string;email:string;roleId:number}){
    const password=await hashPassword(TokenUtil.generate());
    const {user,token}=await manage(a,async tx=>{
      await assignable(tx,a,data.roleId);
      const user=await tx.user.create({data:{schoolId:a.schoolId,name:data.name,email:data.email,password,
        createdById:a.id,isActive:false,emailVerified:false},select:{id:true,name:true,email:true,schoolId:true}});
      await tx.userRole.create({data:{userId:user.id,roleId:data.roleId}});
      return {user,token:await issueLink(tx,user.id,"SET_PASSWORD")};
    });
    await sendEmail({email:data.email,subject:"Set your account password",
      html:'<a href="'+process.env.FRONTEND_URL+'/user-email-verify/'+token+'">Set password</a>'});
    return user;
  }
  update(a:Actor,id:number,data:{name?:string;isActive?:boolean;isDeleted?:boolean}){
    return manage(a,async tx=>{
      await target(tx,a,id);
      if(data.isActive && await tx.user.count({where:{id,emailVerified:false,email:{not:null}}})) throw forbid();
      if(data.isActive===false) await tx.token.updateMany({where:{userId:id},data:{isRevoked:true}});
      return tx.user.update({where:{id,schoolId:a.schoolId},data,select:publicUser});
    });
  }
  assign(a:Actor,userId:number,roleId:number){
    return manage(a,async tx=>{
      await target(tx,a,userId);
      await assignable(tx,a,roleId);
      return tx.userRole.upsert({where:{userId_roleId:{userId,roleId}},create:{userId,roleId},update:{}});
    });
  }
  async permissions(a:Actor,userId:number){
    await this.get(a,userId);
    return prisma.userPermission.findMany({where:{userId,user:{schoolId:a.schoolId}},include:{permission:true}});
  }
  override(a:Actor,userId:number,permissionId:number,granted:boolean){
    return manage(a,async tx=>{
      await target(tx,a,userId);
      const p=await tx.permission.findUnique({where:{id:permissionId}});
      if(!p || !canDelegate(a,p.key)) throw forbid();
      return override(tx,userId,permissionId,granted);
    });
  }
}
