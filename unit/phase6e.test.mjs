import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {fixture} from "./fixture.mjs";

test("manual environment targets port 8000 and contains no passwords",()=>{
 const env=JSON.parse(readFileSync("postman/School-ERP-Local.postman_environment.json"));
 assert.equal(env.values.find(v=>v.key==="baseUrl").value,"http://localhost:8000");
 for(const name of ["newPassword","bootstrapPassword"]){
  const v=env.values.find(v=>v.key===name);
  assert.equal(v.type,"secret");
  assert.equal(v.value,"");
 }
});
test("school dates, DST boundaries and missing evidence",async()=>{
 const {localDate,dateInstant,suspensionAt}=await import("../dist/models/studentAttendance/eligibility.js");
 assert.equal(localDate(new Date("2024-07-31T19:00:00Z"),"Asia/Kolkata"),"2024-08-01");
 assert.equal(dateInstant("2024-07-31","Asia/Kolkata").toISOString(),"2024-07-31T18:29:59.999Z");
 assert.equal(dateInstant("2024-03-10","America/New_York").toISOString(),"2024-03-11T03:59:59.999Z");
 assert.throws(()=>dateInstant("2024-02-31","UTC"));
 assert.equal(suspensionAt([],null,new Date()),"UNKNOWN");
});
test("two-school grants and record scope",async t=>{
 const {api,p,account,school,password,tag}=await fixture(t);
 const a=await school(tag+"A"),b=await school(tag+"B");
 const login=async (who,s=a)=>{
  const r=await api("auth/login",{schoolCode:s.code,email:who.email,password});
  assert.equal(r.status,200,who.name);
  return r.cookie;
 };
 const get=(path,cookie)=>api(path,null,cookie,"GET");
 const admin=await account(a,"SCHOOL_ADMIN",["student.read","role.delete","role.assign"]);
 const other=await account(b,"SCHOOL_ADMIN",["student.read"],"second");
 await t.test("working day, weekly closure, school holiday and separate calendar",async()=>{
  const {getDayInfo,getPolicy}=await import("../dist/models/studentAttendance/attendance.utils.js");
  const d=new Date("2024-08-01");
  await p.schoolHoliday.create({data:{schoolId:a.id,title:"Closure",startDate:d,endDate:d}});
  const day=async(s,date)=>(await getDayInfo(s.id,date,await getPolicy(s.id))).type;
  assert.equal(await day(a,"2024-08-01"),"HOLIDAY");
  assert.equal(await day(b,"2024-08-01"),"WORKING");
  assert.equal(await day(a,"2024-08-04"),"WEEKLY_OFF");
 });
 const owner=await login(admin), second=await login(other,b);
 await t.test("token cleanup removes expired rows and keeps live sessions",async()=>{
  const {cleanupExpiredTokens}=await import("../dist/utils/tokenCleanup.js");
  const expired=await p.token.create({data:{type:"REFRESH",userId:admin.id,expiresAt:new Date(0),tokenHash:tag+"expired"}});
  await cleanupExpiredTokens();
  assert.equal(await p.token.count({where:{id:expired.id}}),0);
  assert.equal((await get("auth/me",owner)).status,200);
 });
 const learner=await account(a,"STUDENT",["student.read"]);
 const create=(s,code,userId)=>p.student.create({data:{schoolId:s.id,name:code,studentCode:code,userId}});
 const self=await create(a,"SELF",learner.id),peer=await create(a,"PEER"),foreign=await create(b,"OTHER");
 for(const role of ["PRINCIPAL","ACCOUNTANT","STAFF","RECEPTIONIST"]){
  await t.test(role+" honors individual grants, explicit denial and tenant",async()=>{
   const who=await account(a,role,["school.read","student.read"]);
   const session=await login(who);
   assert.equal((await get("schools/me",session)).status,200);
   assert.equal((await get("students/"+self.id,session)).status,200);
   assert.equal((await get("students/"+foreign.id,session)).status,404);
   assert.equal((await get("roles",session)).status,403);
   const permission=await p.permission.findUniqueOrThrow({where:{key:"student.read"}});
   await p.userPermission.create({data:{userId:who.id,permissionId:permission.id,granted:false}});
   assert.equal((await get("students",session)).status,403);
  });
 }
 await t.test("student self only and independent administrator views",async()=>{
  const session=await login(learner);
  assert.equal((await get("students/"+peer.id,session)).status,403);
  const mine=await get("students/"+self.id,session);
  assert.equal(mine.status,200);
  assert.equal(JSON.parse(mine.payload).data.id,self.id);
  assert.equal((await get("students",session)).status,403);
  for(const [cookie,ids] of [[owner,[self.id,peer.id]],[second,[foreign.id]]]){
   const r=await get("students",cookie);
   assert.equal(r.status,200);
   assert.deepEqual(JSON.parse(r.payload).data.map(x=>x.id).sort(),ids.sort());
  }
 });
 await t.test("system role protection and cross-tenant delegation denial",async()=>{
  assert.equal((await api("roles/"+learner.role.id,null,owner,"DELETE")).status,403);
  for(const roleId of [admin.role.id,other.role.id]){
   const r=await api("users/assign-role",{userId:learner.id,roleId},owner);
   assert.equal(r.status,403);
  }
  assert.equal(await p.userRole.count({where:{userId:learner.id}}),1);
 });
 await t.test("a removed role invalidates the in-flight write actor",async()=>{
  const {requireLiveActor,identity,profile}=await import("../dist/models/auth/auth.repository.js");
  const actor=identity(await p.user.findUniqueOrThrow({where:{id:admin.id},include:profile}));
  await requireLiveActor(p,actor);
  await assert.rejects(requireLiveActor(p,{...actor,roles:[...actor.roles,"REMOVED"]}),/Permission denied/);
 });
 await t.test("one section does not imply whole-class attendance access",async()=>{
  const {assertSheetAccess}=await import("../dist/models/studentAttendance/attendance.utils.js");
  const restricted={allowedPairs:[{classId:1,sectionId:2}]};
  assertSheetAccess(restricted,1,2);
  assert.throws(()=>assertSheetAccess(restricted,1),/section/);
  assert.throws(()=>assertSheetAccess(restricted,1,3),/section/);
 });
});
