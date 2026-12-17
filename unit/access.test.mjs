import test, {after} from "node:test";
import prisma from "../dist/config/prisma.js";
after(()=>prisma.$disconnect());
import assert from "node:assert/strict";
import {effectivePermissions} from "../dist/models/auth/auth.repository.js";
import {mobile,login,password} from "../dist/models/auth/auth.validation.js";
import {scope,scopeArgs} from "../dist/config/scope.js";

test("explicit denial wins across grant order and legacy aliases",()=>{
  const overrides=[{key:"role.assign",granted:false},{key:"ASSIGN_ROLE",granted:true},{key:"student.read",granted:true}];
  for(const list of [overrides,[...overrides].reverse()]){
    assert.deepEqual(effectivePermissions(["ASSIGN_ROLE"],list),["student.read"]);
  }
});
test("identity normalization, exclusive identifier and bcrypt input limits",()=>{
  assert.equal(mobile.parse("+91 (99999) 00000"),"9999900000");
  assert.equal(login.safeParse({email:"x@example.invalid",mobile:"9999900000",password:"x"}).success,false);
  assert.equal(password.safeParse("z".repeat(72)+"1").success,false);
  assert.equal(password.safeParse("short").success,false);
});
test("concurrent request contexts isolate filters and writes",async()=>{
  await Promise.all([1,2].map(id=>scope.run(id,async()=>{
    await Promise.resolve();
    const list={where:{isDeleted:false}};
    scopeArgs("Student","findMany",list);
    assert.equal(list.where.schoolId,id);
    const batch={data:[{name:"example"}]};
    scopeArgs("Class","createMany",batch);
    assert.equal(batch.data[0].schoolId,id);
    assert.throws(()=>scopeArgs("Student","update",{where:{id:1},data:{schoolId:id+1}}));
  })));
  assert.equal(scope.getStore(),undefined);
});
