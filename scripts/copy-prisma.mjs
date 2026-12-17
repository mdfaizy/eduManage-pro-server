import { cpSync } from "node:fs";
cpSync("src/generated/prisma", "dist/generated/prisma", {recursive:true});
