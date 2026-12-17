import type {RequestHandler,Response} from "express";
import type {Principal} from "../models/auth/auth.repository.js";
import {ApiError} from "./error.middleware.js";

export function principal(res:Response):Principal {
  if(!res.locals.principal) throw new ApiError(401,"Unauthorized");
  return res.locals.principal;
}
export function schoolActor(res:Response){
  const actor=principal(res);
  if(!actor.schoolId) throw new ApiError(403,"School account required");
  return {...actor,schoolId:actor.schoolId};
}
export const authorizePermissions=(keys:string[]):RequestHandler=>(_req,res,next)=>{
  const user=principal(res);
  if(!keys.length || !keys.every(key=>user.permissions.includes(key))) throw new ApiError(403,"Permission denied");
  next();
};
export const platformOnly:RequestHandler=(_req,res,next)=>{
  const user=principal(res);
  if(user.schoolId!==null || !user.roles.includes("SUPER_ADMIN")) throw new ApiError(403,"Platform account required");
  next();
};
