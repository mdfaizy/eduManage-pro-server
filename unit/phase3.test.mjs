import {fixture} from "./fixture.mjs";
import {phaseFive} from "./phase5.mjs";
import {phaseFour} from "./phase4.mjs";
import {prepareRoles} from "../scripts/prepare-roles.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import jwt from "jsonwebtoken";

test("Phase 3 isolated API", {skip:!process.env.PHASE3_TEST_PASSWORD}, async t=>{
  let mail="";
 const {api,p,account,school,password,tag,plan}=await fixture(t,value=>{mail=value});
 const A=await school(tag+"A"),B=await school(tag+"B");
  const admin=await account(A,"SCHOOL_ADMIN",["user.read","role.assign","role.create","role.update","user.permissions.assign","class.read","user.create"]);
  const other=await account(B,"SCHOOL_ADMIN");
  const platform=await account(null,"SUPER_ADMIN",[],tag);
  const parent=await account(A,"PARENT",["student.read"]);
  const teacher=await account(A,"TEACHER",["class.read"]);
  const student=await account(A,"STUDENT",["student.read"]);
  const login=(u=admin,extra={})=>api("auth/login",{schoolCode:A.code.toLowerCase(),email:u.email,password,...extra});
  const ok=async promise=>{const result=await promise;assert.equal(result.status,200);return result.cookie};
  const expect=async (promise,status)=>assert.equal((await promise).status,status);
  await t.test("reviewed school seed is idempotent",async()=>{
    for(let i=0;i<2;i++) await p.$transaction(tx=>prepareRoles(tx,B.id,{STAFF:["class.read"]}));
    const role=await p.role.findFirstOrThrow({where:{schoolId:B.id,name:"STAFF"},include:{permissions:true}});
    assert.equal(role.permissions.length,1);
  });
  const main=await ok(login(admin,{email:admin.email.toUpperCase()}));
  await t.test("school code, password, mobile and tenant-scoped duplicate email",async()=>{
    await expect(login(admin,{schoolCode:undefined}),401);
    await expect(login(admin,{schoolCode:"missing"}),401);
    await expect(login(admin,{password:randomUUID()}),401);
    await ok(login(admin,{email:undefined,mobile:"+91 99999-00000"}));
    const b=await ok(login(other,{schoolCode:B.code}));
    assert.equal(JSON.parse((await api("auth/me",null,b)).payload).data.schoolId,B.id);
  });
  await t.test("separate platform identity and restricted school operations",async()=>{
    await expect(api("auth/super-admin/login",{email:admin.email,password}),401);
    const global=await ok(api("auth/super-admin/login",{email:platform.email,password}));
    await expect(api("users",null,global),403);
    await expect(login(platform),401);
    await expect(api("permissions",{key:"test"},main),403);
  });
  await t.test("account eligibility, expiry and mandatory change",async()=>{
    const update=data=>p.user.update({where:{id:teacher.id},data});
    for(const data of [{isActive:false},{isDeleted:true},{lockedUntil:new Date(Date.now()+60000)}]){
      await update(data);await expect(login(teacher),401);
      await update({isDeleted:false,isActive:true,lockedUntil:null});
    }
    await update({mustChangePassword:true});
    const limited=await ok(login(teacher));
    await expect(api("auth/me",null,limited),403);
    await expect(api("classes",null,limited),403);
    await update({mustChangePassword:false});
    await p.school.update({where:{id:A.id},data:{status:"BLOCKED"}});
    await expect(api("auth/me",null,main),401);
    await expect(login(),401);
    await p.school.update({where:{id:A.id},data:{status:"ACTIVE"}});
    await p.schoolSubscription.updateMany({where:{schoolId:A.id},data:{endDate:new Date(Date.now()-1000)}});
    await expect(login(),401);
    await p.schoolSubscription.updateMany({where:{schoolId:A.id},data:{endDate:new Date(Date.now()+86400000)}});
    const expired=jwt.sign({userId:admin.id,sid:1},process.env.JWT_SECRET,{expiresIn:-1,issuer:"school-erp",audience:"school-erp-api"});
    await expect(api("auth/me",null,"accessToken="+expired),401);
  });
  await t.test("foreign records, delegation limits and protected roles",async()=>{
    await expect(api("users/"+other.id,null,main),404);
    await expect(api("users/assign-role",{userId:student.id,roleId:other.role.id},main),403);
    await expect(api("users/assign-role",{userId:other.id,roleId:student.role.id},main),404);
    await expect(api("users/assign-role",{userId:student.id,roleId:platform.role.id},main),403);
    await expect(api("roles",{name:"SUPER_ADMIN"},main),403);
    await expect(api("roles/"+teacher.role.id,{name:"EDIT"},main,"PUT"),403);
    const grant=await p.permission.upsert({where:{key:"payroll.read"},update:{},create:{key:"payroll.read"}});
    await expect(api("users/"+student.id+"/permissions/grant",{permissionId:grant.id},main),403);
    await expect(api("users",null,await ok(login(parent))),403);
    await expect(api("roles",{name:"CUSTOM"},main),201);
    await expect(api("roles",{name:"OTHER"},main,"POST",{origin:"https://outside.invalid"}),403);
  });
  await t.test("linked children, own student, teacher assignment and scoped school queries",async()=>{
    const pa=await p.parent.create({data:{schoolId:A.id,userId:parent.id}});
    const child=await p.student.create({data:{name:"Child",studentCode:"1",userId:student.id,schoolId:A.id}});
    const stranger=await p.student.create({data:{name:"Other",studentCode:"2",schoolId:A.id}});
    await p.studentParent.create({data:{studentId:child.id,parentId:pa.id,schoolId:A.id}});
    for(const u of [parent,student]){
      const cookie=await ok(login(u));
      await expect(api("students/"+child.id,null,cookie),200);
      await expect(api("students/"+stranger.id,null,cookie),403);
      await expect(api("students",null,cookie),403);
    }
    const c=await p.class.create({data:{name:"A",schoolId:A.id}});
    const c2=await p.class.create({data:{name:"B",schoolId:A.id}});
    const foreign=await p.class.create({data:{name:"Foreign",schoolId:B.id}});
    const section=await p.section.create({data:{schoolId:A.id,name:"X",classId:c.id}});
    const emp=await p.teacher.create({data:{schoolId:A.id,userId:teacher.id,teacherCode:"T"}});
    await p.classTeacher.create({data:{schoolId:A.id,teacherId:emp.id,classId:c.id,sectionId:section.id}});
    const tc=await ok(login(teacher));
    await expect(api("classes/"+c.id,null,tc),200);
    await expect(api("classes/"+c2.id,null,tc),403);
    await expect(api("classes/"+foreign.id,null,tc),403);
    await expect(api("classes?schoolId="+B.id,null,main),403);
    const list=await api("classes",null,main);
    assert.equal(list.status,200);assert.ok(!list.payload.includes("Foreign"));
  });
  await t.test("explicit denial overrides role and applies immediately",async()=>{
    const permission=await p.permission.findUniqueOrThrow({where:{key:"user.read"}});
    await ok(api("users",null,main));
    await p.userPermission.create({data:{userId:admin.id,permissionId:permission.id,granted:false}});
    await expect(api("users",null,main),403);
  });
  await t.test("invitation, one-use password setup and reset",async()=>{
    await expect(api("users",{name:"Invited",email:tag+"@example.invalid",roleId:teacher.role.id},main),201);
    const token=mail.match(/verify\/([0-9a-f]+)/)?.[1];
    assert.ok(token);
    await expect(api("users/set-password",{token,password}),200);
    await expect(api("users/set-password",{token,password}),400);
    await expect(api("auth/forgot-password",{schoolCode:A.code,email:parent.email}),200);
    const reset=mail.match(/reset-password\/([0-9a-f]+)/)?.[1];
    assert.ok(reset);
    await expect(api("auth/reset-password",{token:reset,password:password+"X"}),200);
    await expect(api("auth/reset-password",{token:reset,password:password+"Y"}),400);
  });
  await t.test("registration and verification links are single use",async()=>{
    const prefix=tag.toLowerCase();
    const reg=await api("auth/register-school",{schoolName:tag,adminName:"Admin",adminEmail:"reg"+prefix+"@example.invalid",
      schoolEmail:"school"+prefix+"@example.invalid",password});
    assert.equal(reg.status,201);
    const token=mail.match(/verify-email\?token=([0-9a-f]+)/)?.[1];
    assert.ok(token);
    await expect(api("auth/verify-email?token="+token),200);
    await expect(api("auth/verify-email?token="+token),400);
    await expect(login(admin,{schoolCode:JSON.parse(reg.payload).schoolCode,email:"reg"+prefix+"@example.invalid"}),401);
  });
  await t.test("failed login limit and automatic expiry",async()=>{
    for(let i=0;i<5;i++) await expect(login(teacher,{password:tag}),401);
    const account=await p.user.findUniqueOrThrow({where:{id:teacher.id}});
    assert.ok(account.lockedUntil>new Date());
    await expect(login(teacher),401);
    await p.user.update({where:{id:teacher.id},data:{lockedUntil:new Date(Date.now()-1000)}});
    await ok(login(teacher));
  });
  await t.test("successful rotation, all-device logout and password change",async()=>{
    const first=await ok(login(teacher)),second=await ok(login(teacher));
    const rotated=await ok(api("auth/refresh",{},first));
    await expect(api("auth/me",null,first),401);
    await ok(api("auth/me",null,rotated));
    await ok(api("auth/logout-all",{},second));
    await expect(api("auth/me",null,rotated),401);
    await expect(api("auth/refresh",{},second),401);
    await p.user.update({where:{id:teacher.id},data:{mustChangePassword:true}});
    const cookie=await ok(login(teacher));
    await expect(api("auth/change-password",{currentPassword:password,newPassword:"bad"},cookie),400);
    await ok(api("auth/change-password",{currentPassword:password,newPassword:password+"z"},cookie));
    await expect(api("auth/me",null,cookie),401);
    await ok(login(teacher,{password:password+"z"}));
  });
  await t.test("logout and concurrent refresh replay revoke access",async()=>{
    const device=await ok(login());
    await ok(api("auth/logout",{},device));
    await expect(api("auth/refresh",{},device),401);
    await expect(api("auth/me",null,device),401);
    const pair=await Promise.all([api("auth/refresh",{},main),api("auth/refresh",{},main)]);
    assert.deepEqual(pair.map(x=>x.status).sort(),[200,401]);
    await expect(api("auth/me",null,pair.find(x=>x.status===200).cookie),401);
    await expect(api("auth/refresh",{},main),401);
  });
  await t.test("Phase 4",async suite=>phaseFour(suite,{api,p,platform,password,A,B,admin,login,ok,expect,tag}));
  await t.test("Phase 5",async suite=>phaseFive(suite,{api,p,login,ok,account,A,B,teacher,parent,student,password,plan,other}));
});
