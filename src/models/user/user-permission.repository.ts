import type {SchoolTx} from "../../config/prisma.js";
export function override(tx:SchoolTx,userId:number,permissionId:number,granted:boolean){
  return tx.userPermission.upsert({where:{userId_permissionId:{userId,permissionId}},
     create:{userId,permissionId,granted},update:{granted}});
}
