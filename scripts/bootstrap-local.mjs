import "dotenv/config";
import assert from "node:assert/strict";
import {writeFileSync} from "node:fs";
import {prepareRoles} from "./prepare-roles.mjs";
import {runLocal} from "./local-diagnostics.mjs";
await runLocal("Administrator bootstrap failed",async()=>{
  const {hashPassword,comparePassword}=await import("../dist/utils/password.js");
  const {password:validatePassword}=await import("../dist/models/auth/auth.validation.js");
  const {default:routes}=await import("../docs/phase6c/routes.mjs");
  const {default:prisma}=await import("../dist/config/prisma.js");
  const email="mdgmfaizy512@gmail.com";
  const name="Faizy Super Admin";
  const keys=[...new Set(routes.filter(x=>x.scope==="SUPER_ADMIN" || ["plans","permissions"].includes(x.group)).flatMap(x=>x.key.split(" + ")))].sort();
  assert.equal(keys.length,28);
  assert(keys.every(k=>/^(platform\.|permission\.|plan\.read$)/.test(k)));
  const secret=process.env.LOCAL_BOOTSTRAP_PASSWORD;
  delete process.env.LOCAL_BOOTSTRAP_PASSWORD;
  try {
    const target="school_saas_v2";
    assert.equal(process.env.DATABASE_NAME,target);
    assert.equal(new URL(process.env.DATABASE_URL).pathname,"/"+target);
    assert(["localhost","127.0.0.1"].includes(process.env.DATABASE_HOST));
    const [actual]=await prisma.$queryRaw`SELECT DATABASE() AS dbName, @@port AS port`;
    assert.equal(actual.dbName,target);assert.equal(Number(actual.port),3306);
    const existing=await prisma.user.findFirst({where:{email,schoolId:null}});
    if(!existing){
      assert(secret && validatePassword.safeParse(secret).success,"Protected bootstrap password required");
      const password=await hashPassword(secret);
      await prisma.$transaction(async tx=>{
        for(const model of ["school","plan","user","role","permission","schoolSubscription"])
          assert.equal(await tx[model].count(),0,"Expected empty initial installation");
        await prepareRoles(tx,null,{SUPER_ADMIN:keys});
        const role=await tx.role.findFirstOrThrow({where:{name:"SUPER_ADMIN",schoolId:null,isSystem:true}});
        const user=await tx.user.create({data:{name,email,password,schoolId:null,isActive:true,emailVerified:true,mustChangePassword:true}});
        await tx.userRole.create({data:{roleId:role.id,userId:user.id}});
      },{timeout:60000,isolationLevel:"Serializable"});
    }
    const user=await prisma.user.findFirstOrThrow({where:{schoolId:null,email},include:{roles:{include:{role:{include:{permissions:{include:{permission:true}}}}}}}});
    assert(user.name===name && user.isActive && user.emailVerified && !user.isDeleted);
    assert.equal(user.roles.length,1);
    const role=user.roles[0].role;
    assert(role.isSystem && role.schoolId===null && role.name==="SUPER_ADMIN");
    assert.deepEqual(role.permissions.map(p=>p.permission.key).sort(),keys);
    if(!existing) assert(await comparePassword(secret,user.password));
    const result={database:actual.dbName,role:role.name,schoolId:user.schoolId,permissions:keys.length,keys,mustChangePassword:user.mustChangePassword};
    writeFileSync("docs/phase6e/bootstrap.json",JSON.stringify(result,null,2)+"\n");
    console.log(existing?"Existing administrator verified, unchanged":"Created and verified initial administrator",keys.length,"permissions");
  }
  finally {await prisma.$disconnect();}
});
