import {principal} from "../../middlewares/permission.middleware.js";
import type { RequestHandler,Response } from "express";
import {AuthService} from "./auth.service.js";

const cookie={httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict" as const,path:"/"};
function set(res:Response,pair:{accessToken:string;refreshToken:string}){
  res.cookie("accessToken",pair.accessToken,{...cookie,maxAge:900000});
  res.cookie("refreshToken",pair.refreshToken,{...cookie,maxAge:604800000});
}
function clear(res:Response){
  res.clearCookie("accessToken",cookie);
  res.clearCookie("refreshToken",cookie);
}
function login(platform:boolean):RequestHandler{
  return async(req,res)=>{
    const result=await AuthService.login(req.body,platform);
    set(res,result);
    res.json({user:result.user});
  };
}
export const AuthController={
  login:login(false),superLogin:login(true),
  async registerSchool(req,res){res.status(201).json(await AuthService.registerSchool(req.body))},
  async refresh(req,res){
    set(res,await AuthService.refresh(req.cookies.refreshToken));
    res.json({message:"Refreshed"});
  },
  async logout(req,res){
    await AuthService.logout(req.cookies.refreshToken);
    clear(res);
    res.json({message:"Logged out"});
  },
  async logoutAll(req,res){
    await AuthService.logoutAll(principal(res).id);
    clear(res);
    res.json({message:"Logged out"});
  },
  me(req,res){res.json({success:true,data:req.user})},
  async forgotPassword(req,res){
    await AuthService.forgotPassword(req.body).catch(()=>undefined);
    res.json({message:"If email exists, reset link sent"});
  },
  async verifyEmail(req,res){
    await AuthService.redeem("VERIFY_EMAIL",req.query.token);
    res.json({message:"Email verified successfully"});
  },
  async resetPassword(req,res){
    await AuthService.redeem("RESET_PASSWORD",req.body);
    clear(res);
    res.json({message:"Password reset successful"});
  },
  async setPassword(req,res){
    await AuthService.redeem("SET_PASSWORD",req.body);
    res.json({success:true,message:"Password set successfully"});
  },
  async changePassword(req,res){
    await AuthService.change(principal(res).id,req.body);
    clear(res);
    res.json({message:"Password changed"});
  }
} satisfies Record<string,RequestHandler>;
