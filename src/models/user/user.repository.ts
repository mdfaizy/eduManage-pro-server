import prisma from "../../config/prisma.js";
import type {Prisma} from "../../generated/prisma/index.js";
export const publicUser={id:true,name:true,mobile:true,email:true,schoolId:true,isActive:true,emailVerified:true,
  createdAt:true,updatedAt:true,roles:{include:{role:true}},teacher:{select:{id:true,teacherCode:true,status:true}}} satisfies Prisma.UserSelect;
export class UserRepository {
  findByEmail(email:string,schoolId:number){
    return prisma.user.findUnique({where:{schoolId_email:{schoolId,email}},select:{id:true}});
  }
  async list(schoolId:number,page:number,limit:number,search?:string,role?:string){
    const where:Prisma.UserWhereInput={schoolId,isDeleted:false,
      ...(search?{OR:[{name:{contains:search}},{email:{contains:search}}]}:{}),
      ...(role?{roles:{some:{role:{schoolId,name:role}}}}:{})};
    const [data,total]=await prisma.$transaction([
      prisma.user.findMany({where,select:publicUser,orderBy:{id:"desc"},skip:(page-1)*limit,take:limit}),
      prisma.user.count({where})
    ]);
    return {data,meta:{page,limit,total,totalPages:Math.ceil(total/limit)}};
  }
}
