import type {RequestHandler} from "express";
import {z} from "zod";
import {schoolActor} from "../../middlewares/permission.middleware.js";
import {email} from "../auth/auth.validation.js";
import {UserService} from "./user.service.js";
const service=new UserService();
const id=z.coerce.number().int().positive();
const name=z.string().trim().min(1).max(191);
const status=z.object({isActive:z.boolean()}).strict();
function permission(granted:boolean):RequestHandler{
  return async(req,res)=>{
    const {permissionId}=z.object({permissionId:id}).strict().parse(req.body);
    await service.override(schoolActor(res),id.parse(req.params.id),permissionId,granted);
    res.json({success:true,message:granted?"Permission granted":"Permission revoked"});
  };
}
export default {
  async createUser(req,res){
    const payload=z.object({name,email,roleId:id}).strict().parse(req.body);
    const user=await service.invite(schoolActor(res),payload);
    res.status(201).json({success:true,message:"Invite sent",user});
  },
  async getUsersPaginated(req,res){
    const {page,limit,search,role}=z.object({page:id.max(100000).default(1),limit:id.max(100).default(10),
      search:z.string().trim().max(191).optional(),role:z.string().trim().max(191).toUpperCase().optional()}).parse(req.query);
    res.json({success:true,...await service.list(schoolActor(res).schoolId,page,limit,search,role)});
  },
  async getUser(req,res){res.json({success:true,data:await service.get(schoolActor(res),id.parse(req.params.id))})},
  async updateUser(req,res){
    const data=z.object({name}).strict().parse(req.body);
    res.json({success:true,data:await service.update(schoolActor(res),id.parse(req.params.id),data)});
  },
  async updateUserStatus(req,res){
    await service.update(schoolActor(res),id.parse(req.params.id),status.parse(req.body));
    res.json({success:true,message:"Status updated"});
  },
  async deleteUser(req,res){
    await service.update(schoolActor(res),id.parse(req.params.id),{isDeleted:true,isActive:false});
    res.json({success:true,message:"User deleted"});
  },
  async assignRole(req,res){
    const {userId,roleId}=z.object({userId:id,roleId:id}).strict().parse(req.body);
    await service.assign(schoolActor(res),userId,roleId);
    res.json({success:true,message:"Role assigned"});
  },
  async getUserPermissions(req,res){
    res.json({success:true,data:await service.permissions(schoolActor(res),id.parse(req.params.id))});
  },
  grantPermission:permission(true),revokePermission:permission(false)
} satisfies Record<string,RequestHandler>;
