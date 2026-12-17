import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import {randomUUID} from "node:crypto";
import {disposableTarget,verifyPool} from "../dist/config/testTarget.js";
const password=randomUUID();
const env={NODE_ENV:"test",PHASE6B_DIR:path.resolve("dist/phase6b-example/db"),PHASE3_TEST_PASSWORD:password,
DATABASE_HOST:"127.0.0.1",DATABASE_NAME:"phase3_test",DATABASE_PORT:"45496",DATABASE_PASSWORD:password,
DATABASE_USER:"root",DATABASE_URL:"mysql://root:"+password+"@127.0.0.1:45496/phase3_test"};
test("explicit disposable configuration only",()=>{
 assert.equal(disposableTarget(env).database,"phase3_test");
 for(const field of Object.keys(env))assert.throws(()=>disposableTarget({...env,[field]:undefined}));
});
for(const name of ["school_saas","school_saas_v2","mysql","other"]) test("reject "+name+" before writes",()=>{
 const badUrl=env.DATABASE_URL.replace("phase3_test",name);
 for(const change of [{DATABASE_NAME:name},{DATABASE_URL:badUrl},{DATABASE_NAME:name,DATABASE_URL:badUrl}])
  assert.throws(()=>disposableTarget({...env,...change}));
 assert.throws(()=>verifyPool(env,{dir:env.PHASE6B_DIR,dbName:name,port:45496}));
});
test("reject mismatched endpoint, credentials, datadir and missing explicit mode",()=>{
 for(const change of [{DATABASE_PORT:"3306"},{DATABASE_HOST:"localhost"},{DATABASE_PASSWORD:"wrong"},
 {DATABASE_URL:env.DATABASE_URL+"?database=school_saas"},{PHASE6B_DIR:path.resolve("dist/db")},{NODE_ENV:"development"}])
 assert.throws(()=>disposableTarget({...env,...change}));
 for(const change of [{dir:path.resolve("dist/db")},{port:3306}])
 assert.throws(()=>verifyPool(env,{dir:env.PHASE6B_DIR,dbName:"phase3_test",port:45496,...change}));
});
