import "dotenv/config";
import mariadb from "mariadb";
import {readFileSync,writeFileSync,readdirSync} from "node:fs";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {runLocal} from "./local-diagnostics.mjs";
await runLocal("Database setup or verification failed",async()=>{
  const target="school_saas_v2", mode=process.argv[2], env=process.env;
  assert(["init","verify"].includes(mode));
  assert(!env.PHASE6B_DIR && !env.PHASE3_TEST_PASSWORD && env.NODE_ENV!=="test");
  const url=new URL(env.DATABASE_URL);
  assert(["localhost","127.0.0.1"].includes(env.DATABASE_HOST));
  assert(["localhost","127.0.0.1"].includes(url.hostname));
  assert.equal(url.protocol,"mysql:");
  assert.equal(Number(url.port||3306),3306);
  assert.equal(Number(env.DATABASE_PORT||3306),3306);
  assert.equal(url.pathname,"/"+env.DATABASE_NAME);
  assert(["school_saas",target].includes(env.DATABASE_NAME));
  assert(decodeURIComponent(url.username)===env.DATABASE_USER && decodeURIComponent(url.password)===env.DATABASE_PASSWORD);
  assert(!url.search && !url.hash);
  url.pathname="/"+target;
  const base="prisma/fresh-migrations/";
  const packages=readdirSync(base).filter(x=>/^\d{14}_/.test(x)).sort();
  const sql=packages.map(x=>readFileSync(base+x+"/migration.sql","utf8"));
  const expected=JSON.parse(readFileSync("docs/phase6d/database.json"));
  assert.equal(packages.length,4);
  assert.equal((sql[0].match(/CREATE TABLE/g)||[]).length,69);
  const conn=await mariadb.createConnection({host:env.DATABASE_HOST,user:env.DATABASE_USER,password:env.DATABASE_PASSWORD,port:3306});
  const q=(sql,args)=>conn.query(sql,args);
  try {
   const [info]=await q("SELECT @@port AS port, VERSION() AS v, DATABASE() AS db");
   assert.equal(Number(info.port),3306);assert.match(info.v,/^8\./);assert.equal(info.db,null);
   if(mode==="init"){
     const [lock]=await q("SELECT GET_LOCK('school_saas_v2_init',0) AS ok");assert.equal(Number(lock.ok),1);
     const objects=await q("SELECT TABLE_NAME FROM information_schema.tables WHERE table_schema=? UNION ALL SELECT ROUTINE_NAME FROM information_schema.routines WHERE routine_schema=? UNION ALL SELECT EVENT_NAME FROM information_schema.events WHERE event_schema=?",[target,target,target]);
     if(objects.length)throw Error("STOP: target contains objects, no initialization performed");
     if(!(await q("SELECT schema_name FROM information_schema.schemata WHERE schema_name=?",[target])).length)
       await q("CREATE DATABASE school_saas_v2 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
   }
   await q("USE school_saas_v2");
   assert.equal((await q("SELECT DATABASE() AS db"))[0].db,target);
   const cli=(sub)=>execFileSync(process.execPath,["node_modules/prisma/build/index.js","migrate",sub],{env:{...env,DATABASE_NAME:target,DATABASE_URL:url.href},stdio:"pipe",windowsHide:true});
   if(mode==="init")cli("deploy");
   const tables=await q("SELECT LOWER(TABLE_NAME) n FROM information_schema.tables WHERE table_schema=DATABASE() AND TABLE_NAME <> '_prisma_migrations'");
   const checks=await q("SELECT CONSTRAINT_NAME n FROM information_schema.check_constraints WHERE constraint_schema=DATABASE()");
   const triggers=await q("SELECT TRIGGER_NAME n FROM information_schema.triggers WHERE trigger_schema=DATABASE()");
   for(const [i,rows] of [tables,checks,triggers].entries())assert.deepEqual(rows.map(x=>x.n.toLowerCase()).sort(),expected[i].map(x=>x.name.toLowerCase()).sort());
   const history=await q("SELECT migration_name, checksum FROM _prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL ORDER BY migration_name");
   assert.deepEqual(history.map(x=>x.migration_name),packages);
   history.forEach((x,i)=>assert.equal(x.checksum,createHash("sha256").update(sql[i]).digest("hex")));
   if(mode==="init")for(const {n} of tables) {
     assert(/^[a-z0-9_]+$/.test(n));assert.equal(Number((await q("SELECT COUNT(*) AS n FROM "+String.fromCharCode(96)+n+String.fromCharCode(96)))[0].n),0);
   }
   const [keys]=await q("SELECT COUNT(DISTINCT IF(INDEX_NAME='PRIMARY',TABLE_NAME,NULL)) pks,COUNT(DISTINCT TABLE_NAME,INDEX_NAME) indexes,COUNT(DISTINCT IF(NON_UNIQUE=0,TABLE_NAME,NULL),INDEX_NAME) uniqueIndexes FROM information_schema.statistics WHERE table_schema=DATABASE() AND TABLE_NAME <> '_prisma_migrations'");
   const fk=(await q("SELECT CONSTRAINT_NAME FROM information_schema.referential_constraints WHERE constraint_schema=DATABASE()")).length;
   assert.equal(fk,(sql[0].match(/FOREIGN KEY/g)||[]).length);
   const result={target,version:info.v,tables:tables.length,checks:checks.length,triggers:triggers.length,foreignKeys:fk,primaryKeys:Number(keys.pks),indexes:Number(keys.indexes),uniqueIncludingPrimary:Number(keys.uniqueIndexes),migrations:packages};
   console.log(result);
   cli("status");
   console.log("Local schema and migration history verified");
   if(mode==="init"){
    const orig=readFileSync(".env","utf8");
    const change=(text,k,value)=>{
      const re=new RegExp("^\\s*"+k+"\\s*=.*$","gm");
      assert.equal((text.match(re)||[]).length,1);
      return text.replace(re,()=>k+"="+JSON.stringify(value));
    };
    const updated=change(change(orig,"DATABASE_NAME",target),"DATABASE_URL",url.href);
    writeFileSync(".env",updated);
   }
   writeFileSync("docs/phase6e/database.json",JSON.stringify(result,null,2)+"\n");
  } finally {await conn.end();}
});
