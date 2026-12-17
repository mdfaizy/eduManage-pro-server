import prisma from "../../config/prisma.js";
import type {SchoolTx} from "../../config/prisma.js";

export const details={permissions:{include:{permission:true}}};
export class RoleRepository {
  findByName(name:string,schoolId:number){
    return prisma.role.findUnique({where:{name_schoolId:{name,schoolId}}});
  }
  findAllBySchool(schoolId:number){
    return prisma.role.findMany({where:{schoolId},include:details});
  }
  findById(id:number,schoolId:number,db:SchoolTx=prisma){
    return db.role.findUnique({where:{id,schoolId},include:details});
  }
}
