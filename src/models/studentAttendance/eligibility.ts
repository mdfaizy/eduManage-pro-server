import prisma from "../../config/prisma.js";
import {academicYearForDate,addDays,httpError,isDateString,toDbDate,getDayInfo,getPolicy} from "./attendance.utils.js";

export function localDate(at:Date,timezone:string) {
  const parts = new Intl.DateTimeFormat("en-CA",{timeZone:timezone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(at);
  return ["year","month","day"].map(k=>parts.find(p=>p.type===k)!.value).join("-");
}
export async function schoolZone(schoolId:number){
  const school=await prisma.school.findUniqueOrThrow({where:{id:schoolId},select:{timezone:true}});
  return school.timezone;
}
export async function schoolToday(schoolId:number){
  return localDate(new Date(),await schoolZone(schoolId));
}
// Find the last millisecond of a local calendar date, including DST transitions.
// A sheet for today cannot include a change scheduled for later today.
export function dateInstant(date:string,zone:string,now=new Date()){
  if(!isDateString(date))throw httpError(422,"Invalid calendar date");
  if(localDate(now,zone)===date)return now;
  const next=toDbDate(addDays(date,1)).getTime();
  let lo=next-86400000,hi=next+86400000;
  while(hi-lo>1){
    const mid=Math.floor((hi+lo)/2);
    if(localDate(new Date(mid),zone)<=date)lo=mid;else hi=mid;
  }
  const at=new Date(lo);
  if(localDate(at,zone)!==date)throw httpError(422,"Date does not exist in school timezone");
  return at;
}
export const during=(at:Date)=>({startedAt:{lte:at},OR:[{endedAt:null},{endedAt:{gt:at}}]});
export async function roster(schoolId:number,date:string,classId:number,sectionId?:number|null,yearId?:number|null,ids?:number[]){
  const year=await academicYearForDate(schoolId,date);
  if(!year || (yearId!=null && year.id!==yearId))throw httpError(422,"Attendance date outside the selected academic year");
  const at=dateInstant(date,await schoolZone(schoolId));
  const interval=during(at);
  const records=await prisma.studentAcademicRecord.findMany({
    where:{schoolId,academicYearId:year.id,studentId:ids?{in:ids}:undefined,
      placements:{some:{schoolId,classId,sectionId:sectionId??undefined,...interval}}},
    select:{studentId:true,admissionNo:true,closedAt:true,
      placements:{where:{schoolId,...interval},select:{rollNumber:true}},
      student:{select:{id:true,name:true,studentCode:true,gender:true,profilePhoto:true,
        admissions:{where:{schoolId,academicYearId:year.id,status:"ACTIVE"},select:{admissionDate:true}}}}}
  });
  return records.map(r=>{
    const {admissions,...student}=r.student;
    if(r.placements.length!==1 || admissions.length>1 || (r.closedAt && r.closedAt<=at) ||
       admissions.some(a=>a.admissionDate>at))throw httpError(409,"Conflicting enrollment history");
    return {studentId:r.studentId,student,admissionNo:r.admissionNo,rollNumber:r.placements[0].rollNumber};
  }).sort((a,b)=>a.rollNumber-b.rollNumber || a.studentId-b.studentId);
}

// Evidence for workforce attendance, independent of rights to edit a session.
export async function employeeAt(schoolId:number,kind:"teacher"|"staff",id:number,at:Date){
  const query={where:{schoolId,id},select:{userId:true,user:{select:{suspendedAt:true}}}};
  const person=kind==="teacher"?await prisma.teacher.findFirst(query):await prisma.staff.findFirst(query);
  if(!person)throw httpError(404,"Employee not found");
  const date=localDate(at,await schoolZone(schoolId));
  const year=await academicYearForDate(schoolId,date);
  const day=await getDayInfo(schoolId,date,await getPolicy(schoolId));
  const periods=await prisma.employmentPeriod.findMany({
    where:{schoolId,...(kind==="teacher"?{teacherId:id}:{staffId:id}),...during(at)},
    select:{status:true},take:2});
  if(periods.length>1)throw httpError(409,"Conflicting employment history");
  const events=await prisma.auditLog.findMany({
    where:{schoolId,entity:"User",entityId:person.userId,action:{in:["user.suspend","user.resume"]}},
    select:{action:true,createdAt:true},orderBy:[{createdAt:"asc"},{id:"asc"}]});
  const suspension=suspensionAt(events,person.user.suspendedAt,at);
  const assignments=kind==="teacher" && year?await prisma.assignmentInterval.findMany({
    where:{schoolId,teacherId:id,academicYearId:year.id,...during(at)},
    select:{classId:true,sectionId:true,subjectId:true}}):[];
  return {date,yearId:year?.id??null,day,employment:periods[0]?.status??null,suspension,assignments};
}
export function suspensionAt(events:{action:string;createdAt:Date}[],current:Date|null,at:Date){
  if(current && current<=at)return "SUSPENDED";
  const previous=events.filter(e=>e.createdAt<=at);
  const prior=previous[previous.length-1];
  if(prior?.action==="user.suspend")return "SUSPENDED";
  if(prior?.action==="user.resume")return "RESUMED";
  return "UNKNOWN";
}
