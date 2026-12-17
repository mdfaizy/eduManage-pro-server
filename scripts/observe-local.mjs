import "dotenv/config";
import assert from "node:assert/strict";
import cron from "node-cron";
import fs from "node:fs";
import mariadb from "mariadb";
import {runLocal} from "./local-diagnostics.mjs";
await runLocal("Scheduler observation failed",async()=>{
  const {default:p}=await import("../dist/config/prisma.js");
  const {processDue}=await import("../dist/models/subscription/subscription.service.js");
  const {cleanupExpiredTokens}=await import("../dist/utils/tokenCleanup.js");
  const [info]=await p.$queryRaw`SELECT DATABASE() AS name, @@port AS port`;
  assert.equal(info.name,"school_saas_v2");
  assert.equal(Number(info.port),3306);
  assert(["localhost","127.0.0.1"].includes(process.env.DATABASE_HOST));
  for(const table of ["school","plan","schoolSubscription","subscriptionChange","teacher","student","parent","token"])
    assert.equal(await p[table].count(),0,"Empty v2 installation required");
  assert.equal(await p.user.count(),1);
  
  const conn=await mariadb.createConnection({host:process.env.DATABASE_HOST,user:process.env.DATABASE_USER,password:process.env.DATABASE_PASSWORD,database:info.name,port:3306});
  assert.equal((await conn.query("SELECT DATABASE() db"))[0].db,info.name);
  const columns=await conn.query(`SELECT COLUMN_NAME AS fieldName,COLUMN_TYPE AS definition FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='subscriptionchange' AND COLUMN_NAME IN ('changeType','status')`);
  await conn.end();
  assert.equal(columns.length,2);
  for(const col of columns){
  
   const key=col.fieldName==="changeType"?"SubscriptionChangeType":"SubscriptionChangeStatus";
   const types=await import("../dist/generated/prisma/index.js");
   assert.equal(col.definition,"enum("+Object.keys(types.default[key]).map(k=>"'"+k+"'").join(",")+")");
  }
  const logError=console.error;
  let failures=0;
  console.error=(...args)=>{failures++;logError("Scheduler reported a failure")};
  await processDue();
  await cleanupExpiredTokens();
  await import("../dist/utils/cron.js");
  const tasks=Array.from(cron.getTasks().values());
  const sweep=tasks.find(t=>t.cronExpression==="* * * * *");
  assert(sweep);
  const ticks=[];
  try {
   await new Promise((resolve,reject)=>{
     const timer=setTimeout(()=>reject(Error("Scheduler timeout")),155000);
     sweep.on("execution:failed",event=>{clearTimeout(timer);reject(event.execution.error)});
     sweep.on("execution:finished",event=>{
       ticks.push(event.date.toISOString());
       console.log("Completed subscription tick",ticks.at(-1));
       if(ticks.length===2){clearTimeout(timer);resolve();}
     });
   });
   assert.equal(failures,0,"Scheduler or cleanup logged an error");
   fs.writeFileSync("docs/phase6e/scheduler.json",JSON.stringify({database:info.name,columns,ticks,failures},null,2));
  } finally {console.error=logError;for(const t of tasks)await t.destroy();await p.$disconnect();}
});
