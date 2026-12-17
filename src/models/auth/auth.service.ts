import {audit} from "../school/school.repository.js";
import bcrypt from "bcryptjs";
import {randomBytes} from "node:crypto";
import {z} from "zod";
import prisma from "../../config/prisma.js";
import type {SchoolTx} from "../../config/prisma.js";
import {sendEmail} from "../../utils/sendEmail.js";
import {TokenUtil} from "../../utils/token.util.js";
import {JWTService} from "../../services/jwt.service.js";
import {ApiError} from "../../middlewares/error.middleware.js";
import {AuthRepository,identity,profile,type Principal} from "./auth.repository.js";
import * as input from "./auth.validation.js";

const denied=()=>new ApiError(401,"Invalid credentials");
const invalid=()=>new ApiError(400,"Invalid or expired link");
const dummy=bcrypt.hash(TokenUtil.generate(),12);
type Tx=SchoolTx;
type Link="VERIFY_EMAIL"|"SET_PASSWORD"|"RESET_PASSWORD";
async function lock(tx:Tx,id:number){
  await tx.$queryRaw`SELECT id FROM User WHERE id=${id} FOR UPDATE`;
}
export async function issueLink(tx:Tx,userId:number,type:Link) {
  const token=TokenUtil.generate();
  await tx.token.updateMany({where:{userId,type,isUsed:false},data:{isRevoked:true}});
  await tx.token.create({data:{userId,type,tokenHash:TokenUtil.hash(token),
    expiresAt:new Date(Date.now()+(type==="RESET_PASSWORD"?900000:86400000))}});
  return token;
}
async function session(tx:Tx,user:Principal) {
  const refreshToken=TokenUtil.generate();
  const row=await tx.token.create({data:{userId:user.id,type:"REFRESH",tokenHash:TokenUtil.hash(refreshToken),
    expiresAt:new Date(Date.now()+604800000)}});
  return {user,refreshToken,accessToken:JWTService.generateAccessToken(user.id,row.id)};
}
async function revoke(tx:Tx,userId:number){
  await tx.token.updateMany({where:{userId,isRevoked:false},data:{isRevoked:true}});
}
export const AuthService={
  async registerSchool(body:unknown){
    const data=input.registration.parse(body);
    const password=await bcrypt.hash(data.password,12);
    const code=data.schoolCode??randomBytes(6).toString("hex").toUpperCase();
    const token=await prisma.$transaction(async tx=>{
      const school=await tx.school.create({data:{code,name:data.schoolName,email:data.schoolEmail}});
      const admin=await tx.user.create({data:{name:data.adminName,email:data.adminEmail,password,
        schoolId:school.id,isActive:false}});
      const role=await tx.role.create({data:{name:"SCHOOL_ADMIN",schoolId:school.id,isSystem:true}});
      await tx.userRole.create({data:{userId:admin.id,roleId:role.id}});
      await audit(tx,null,school.id,"registration.pending","School",school.id,{userId:admin.id});
      return issueLink(tx,admin.id,"VERIFY_EMAIL");
    });
    await sendEmail({email:data.adminEmail,subject:"Verify your email",html:'<a href="'+process.env.FRONTEND_URL+'/verify-email?token='+token+'">Verify email</a>'});
    return {message:"School registered. Admin role assigned. Verify email.",schoolCode:code};
  },
  async login(body:unknown,platform=false){
    const parsed=input.login.safeParse(body);
    if(!parsed.success) throw denied();
    const data=parsed.data;
    const schoolId=await AuthRepository.resolve(data.schoolCode,platform);
    const account=schoolId===undefined ? null : await prisma.user.findFirst({
      where:{schoolId,...(data.email?{email:data.email}:{mobile:data.mobile})},select:{id:true,password:true}});
    const match=await bcrypt.compare(data.password,account?.password??await dummy);
    if(!account) throw denied();
    const result=await prisma.$transaction(async tx=>{
      await lock(tx,account.id);
      const u=await tx.user.findUnique({where:{id:account.id},include:profile});
      if(!u || u.schoolId!==schoolId || u.password!==account.password) return null;
      const user=identity(u);
      if(!user) return null;
      if(!match){
        const attempts=(u.lockedUntil?0:u.failedLoginAttempts)+1;
        await tx.user.update({where:{id:u.id},data:{failedLoginAttempts:attempts,
          lockedUntil:attempts>=5?new Date(Date.now()+900000):null}});
        return null;
      }
      await tx.user.update({where:{id:u.id},data:{failedLoginAttempts:0,lockedUntil:null,lastLoginAt:new Date()}});
      return session(tx,user);
    });
    if(!result) throw denied();
    return result;
  },
  async refresh(raw:unknown){
    if(typeof raw!=="string" || !raw) throw denied();
    const current=await prisma.token.findUnique({where:{tokenHash:TokenUtil.hash(raw)},select:{id:true,userId:true,type:true}});
    if(current?.type!=="REFRESH") throw denied();
    const result=await prisma.$transaction(async tx=>{
      await lock(tx,current.userId);
      const token=await tx.token.findUnique({where:{id:current.id},include:{user:{include:profile}}});
      if(!token || token.isRevoked || token.expiresAt<=new Date()) return null;
      if(token.isUsed){
        await tx.token.updateMany({where:{userId:current.userId,type:"REFRESH"},data:{isRevoked:true}});
        return null;
      }
      const user=identity(token.user);
      if(!user) return null;
      const consumed=await tx.token.updateMany({where:{id:current.id,isUsed:false,isRevoked:false},data:{isUsed:true}});
      return consumed.count===1 ? session(tx,user):null;
    });
    if(!result) throw denied();
    return result;
  },
  async logout(raw:unknown){
    if(typeof raw==="string") await prisma.token.updateMany({where:{tokenHash:TokenUtil.hash(raw),type:"REFRESH"},data:{isRevoked:true}});
  },
  async logoutAll(userId:number){
    await prisma.$transaction(async tx=>{
      await lock(tx,userId);
      await tx.token.updateMany({where:{userId,type:"REFRESH"},data:{isRevoked:true}});
    });
  },
  async forgotPassword(body:unknown){
    const data=z.object({schoolCode:input.code.optional(),email:input.email}).parse(body);
    const schoolId=await AuthRepository.resolve(data.schoolCode,!data.schoolCode);
    if(schoolId===undefined) return;
    const user=await prisma.user.findFirst({where:{schoolId,email:data.email,isDeleted:false,isActive:true,
      ...(schoolId===null?{roles:{some:{role:{schoolId:null,name:"SUPER_ADMIN",isSystem:true}}}}:{})}});
    if(!user?.email) return;
    const token=await prisma.$transaction(async tx=>{await lock(tx,user.id);return issueLink(tx,user.id,"RESET_PASSWORD")});
    await sendEmail({email:user.email,subject:"Reset your password",html:'<a href="'+process.env.FRONTEND_URL+'/reset-password/'+token+'">Reset password</a>'});
  },
  async redeem(type:Link,body:unknown){
    const data=type==="VERIFY_EMAIL"?{token:z.string().min(20).max(256).parse(body),password:null}:input.reset.parse(body);
    const record=await prisma.token.findUnique({where:{tokenHash:TokenUtil.hash(data.token)}});
    if(!record || record.type!==type || record.isUsed || record.isRevoked || record.expiresAt<=new Date()) throw invalid();
    const password=data.password?await bcrypt.hash(data.password,12):null;
    await prisma.$transaction(async tx=>{
      const userId=record.userId;
      await lock(tx,userId);
      const result=await tx.token.updateMany({where:{id:record.id,type,isUsed:false,isRevoked:false,expiresAt:{gt:new Date()}},data:{isUsed:true}});
      if(result.count!==1) throw invalid();
      const u=await tx.user.findUnique({where:{id:userId},include:{school:true}});
      if(!u || u.isDeleted || u.school?.deletedAt || u.school?.status==="BLOCKED" ||
         (type==="RESET_PASSWORD"&&!u.isActive) || (type!=="RESET_PASSWORD"&&u.emailVerified)) throw invalid();
      if(type==="VERIFY_EMAIL" && u.schoolId){
        await audit(tx,userId,u.schoolId,"registration.verified","School",u.schoolId);
      }
      await tx.user.update({where:{id:userId},data:{emailVerified:true,isActive:true,
        ...(password?{password,mustChangePassword:false,lockedUntil:null,failedLoginAttempts:0}:{})}});
      await revoke(tx,userId);
    });
  },
  async change(userId:number,body:unknown){
    const data=input.change.parse(body);
    const account=await prisma.user.findUniqueOrThrow({where:{id:userId}});
    if(!await bcrypt.compare(data.currentPassword,account.password) || await bcrypt.compare(data.newPassword,account.password)) throw denied();
    const password=await bcrypt.hash(data.newPassword,12);
    await prisma.$transaction(async tx=>{
      await lock(tx,userId);
      const result=await tx.user.updateMany({where:{id:userId,password:account.password,isActive:true,isDeleted:false},
        data:{password,mustChangePassword:false}});
      if(!result.count) throw denied();
      await revoke(tx,userId);
    });
  }
};
