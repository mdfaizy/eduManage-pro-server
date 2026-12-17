import type { RequestHandler } from "express";
import { JWTService } from "../services/jwt.service.js";
import { AuthRepository } from "../models/auth/auth.repository.js";

function authenticate(allowChange:boolean):RequestHandler {
  return async (req,res,next)=>{
    if(res.locals.principal) return next();
    let claims;
    try { claims=JWTService.verify(req.cookies?.accessToken) }
    catch { return res.status(401).json({message:"Unauthorized"}) }
    const user=await AuthRepository.session(claims.userId,claims.sid);
    if(!user) return res.status(401).json({message:"Unauthorized"});
    if(user.mustChangePassword && !allowChange) return res.status(403).json({message:"Password change required"});
    req.user=user;
    res.locals.principal=user;
    res.locals.sid=claims.sid;
    next();
  };
}
export const authMiddleware=authenticate(false);
export const passwordMiddleware=authenticate(true);
