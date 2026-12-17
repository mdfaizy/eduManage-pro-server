import path from "node:path";
import {realpathSync} from "node:fs";

export function disposableTarget(env: NodeJS.ProcessEnv) {
  const password = env.PHASE3_TEST_PASSWORD;
  const dir = env.PHASE6B_DIR;
  const fail = (): never => { throw new Error("Explicit disposable MySQL configuration required"); };
  if (!dir || !password || env.NODE_ENV !== "test" || !env.DATABASE_URL) return fail();
  let url: URL;
  try { url = new URL(env.DATABASE_URL); } catch { return fail(); }
  if (env.DATABASE_NAME !== "phase3_test" || url.pathname !== "/phase3_test" ||
      env.DATABASE_HOST !== "127.0.0.1" || url.hostname !== "127.0.0.1" ||
      env.DATABASE_PORT !== "45496" || url.port !== "45496" || url.protocol !== "mysql:" ||
      env.DATABASE_USER !== "root" || url.username !== "root" || url.search || url.hash ||
      env.DATABASE_PASSWORD !== password || decodeURIComponent(url.password) !== password ||
      !/^phase6b-[A-Za-z0-9]+$/.test(path.basename(path.dirname(dir))) ||
      path.dirname(path.dirname(dir)) !== path.resolve("dist") || path.basename(dir) !== "db") return fail();
  return {host:"127.0.0.1",port:45496,database:"phase3_test",user:"root",password};
}

export function verifyPool(env: NodeJS.ProcessEnv, actual: {dbName:string;dir:string;port:unknown}) {
  const db = disposableTarget(env);
  const dir = path.resolve(env.PHASE6B_DIR!);
  if (actual.dbName !== db.database || Number(actual.port) !== db.port ||
      path.resolve(actual.dir) !== dir || realpathSync(dir) !== dir)
    throw new Error("Refusing unverified test connection");
}

