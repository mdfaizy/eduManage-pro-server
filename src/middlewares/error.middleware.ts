import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
export class ApiError extends Error {
  constructor(public status:number,message:string){super(message)}
}
export const errorHandler:ErrorRequestHandler=(err:unknown,_req,res,_next)=>{
  if(err && typeof err==="object" && "code" in err && (err.code==="P2002" || err.code==="P2034")) return res.status(409).json({success:false,message:"Conflicting request"});
  if(err instanceof ApiError) return res.status(err.status).json({success:false,message:err.message});
  if(err instanceof ZodError || err instanceof SyntaxError) return res.status(400).json({success:false,message:"Invalid request"});
  return res.status(500).json({success:false,message:"Internal server error"});
};
