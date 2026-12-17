import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client.js";
import { disposableTarget, verifyPool } from "./testTarget.js";
import { scopeArgs } from "./scope.js";

const testMode = process.env.NODE_ENV === "test" || !!process.env.NODE_TEST_CONTEXT ||
  !!process.env.PHASE6B_DIR || !!process.env.PHASE3_TEST_PASSWORD;
if (testMode) disposableTarget(process.env);
const adapter = new PrismaMariaDb({
  host: process.env.DATABASE_HOST!,
  user: process.env.DATABASE_USER!,
  password: process.env.DATABASE_PASSWORD!,
  database: process.env.DATABASE_NAME!,
  port: Number(process.env.DATABASE_PORT || 3306),
  connectionLimit: 5,
});
const prisma = new PrismaClient({adapter}).$extends({
  query: {$allModels: {$allOperations({model,operation,args,query}) {
    scopeArgs(model,operation,args);
    return query(args);
  }}}
});
if (testMode) {
  const [actual] = await prisma.$queryRaw<{dbName:string;dir:string;port:unknown}[]>`SELECT DATABASE() AS dbName, @@datadir AS dir, @@port AS port`;
  verifyPool(process.env,actual);
}
export default prisma;
export type SchoolTx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];
