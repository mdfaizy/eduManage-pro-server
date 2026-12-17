import test from "node:test";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {logFailure} from "../dist/utils/diagnostics.js";
import {runLocal} from "../scripts/local-diagnostics.mjs";

test("database diagnostics emit only fixed labels and recognized codes", async t=>{
  const lines=[];
  t.mock.method(console,"error",(...values)=>lines.push(values));
  const secret="synthetic-only@123";
  const url="mysql://test:"+encodeURIComponent(secret)+"@localhost/test";
  const failure=Object.assign(new Error(url),{code:"P2021",password:secret,cause:{url}});
  logFailure("Lookup failed",failure);
  logFailure("Query failed",{code:secret,stack:url});
  const previous=process.exitCode;
  try{
    await runLocal("Local check failed",async()=>{throw failure});
    assert.equal(process.exitCode,1);
  }finally{process.exitCode=previous}
  assert.deepEqual(lines,[["Lookup failed","P2021"],["Query failed","ERROR"],["Local check failed","P2021"]]);
});
test("invalid local URL fails before any connection without echoing input",()=>{
  const child=spawnSync(process.execPath,["scripts/fresh-local.mjs","verify"],{
    encoding:"utf8",windowsHide:true,env:{...process.env,NODE_ENV:"development",PHASE6B_DIR:"",PHASE3_TEST_PASSWORD:"",DATABASE_URL:"invalid synthetic-only-secret"}
  });
  assert.equal(child.status,1);
  assert.equal(child.stdout.includes("synthetic-only-secret")||child.stderr.includes("synthetic-only-secret"),false);
  assert.match(child.stderr,/Database setup or verification failed/);
});
