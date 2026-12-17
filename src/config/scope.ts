import { AsyncLocalStorage } from "node:async_hooks";
import {ApiError} from "../middlewares/error.middleware.js";
export const scope=new AsyncLocalStorage<number>();
const globalModels=new Set(["Permission","Plan","Token","UserRole","UserPermission","RolePermission"]);
const createOnly=new Set(["create","createMany","createManyAndReturn"]);

// Runs for top-level model operations in the authenticated school router.
// Composite foreign keys remain necessary for child writes and includes.
export function scopeArgs(model:string,operation:string,args:object){
  const schoolId=scope.getStore();
  if(!schoolId) return;
  if(globalModels.has(model)){
    if(!["findFirst","findUnique","findMany","count"].includes(operation) &&
       !["Token","UserRole"].includes(model)) throw new ApiError(403,"School operation required");
    return;
  }
  const field=model==="School"?"id":"schoolId";
  if(!createOnly.has(operation)){
    const where="where" in args && args.where && typeof args.where==="object"?args.where:{};
    if(field in where && Reflect.get(where,field)!==undefined && Reflect.get(where,field)!==schoolId)
      throw new ApiError(403,"Invalid school");
    Object.assign(args,{where:{...where,[field]:schoolId}});
  }
  if(model==="School" && !operation.startsWith("find") && operation!=="count")
    throw new ApiError(403,"Platform operation required");
  for(const key of ["data","create","update"]){
    const payload:unknown=Reflect.get(args,key);
    for(const item of Array.isArray(payload)?payload:[payload]){
      if(!item || typeof item!=="object") continue;
      if("schoolId" in item && item.schoolId!==schoolId) throw new ApiError(403,"Invalid school");
      if((createOnly.has(operation)||key==="create") && !("school" in item)) Object.assign(item,{schoolId});
    }
  }
}
