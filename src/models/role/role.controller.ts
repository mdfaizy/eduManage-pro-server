import type {RequestHandler} from "express";
import {z} from "zod";
import {schoolActor} from "../../middlewares/permission.middleware.js";
import {RoleService} from "./role.service.js";
const service=new RoleService();
const id=z.coerce.number().int().positive();
const role=z.object({name:z.string().trim().toUpperCase().regex(/^[A-Z][A-Z0-9_ -]{0,79}$/)}).strict();
export default {
  async createRole(req,res){
    const data=await service.save(schoolActor(res),role.parse(req.body).name);
    res.status(201).json({role:data,message:"Role created successfully"});
  },
  async updateRole(req,res){
    const data=await service.save(schoolActor(res),role.parse(req.body).name,id.parse(req.params.id));
    res.json({role:data,message:"Role updated successfully"});
  },
  async getAllRoles(_req,res){res.json({roles:await service.list(schoolActor(res))})},
  async getRoleById(req,res){res.json(await service.get(schoolActor(res),id.parse(req.params.id)))},
  async deleteRole(req,res){
    await service.remove(schoolActor(res),id.parse(req.params.id));
    res.json({message:"Role deleted successfully"});
  },
  async assignPermissions(req,res){
    const {roleId,permissionIds}=z.object({roleId:id,permissionIds:z.array(id).min(1).max(200)}).strict().parse(req.body);
    res.json({role:await service.grant(schoolActor(res),roleId,permissionIds),message:"Permissions assigned successfully"});
  }
} satisfies Record<string,RequestHandler>;
