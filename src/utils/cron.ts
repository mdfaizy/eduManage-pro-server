import { logFailure } from "./diagnostics.js";
import {processDue} from "../models/subscription/subscription.service.js";
import cron from "node-cron";
import { cleanupExpiredTokens } from "./tokenCleanup.js";

// Every 10 minutes
cron.schedule("*/5 * * * *", async () => {
  console.log("⏳ Running token cleanup...");
  await cleanupExpiredTokens();
});

// cron.schedule("* * * * *",async()=>{
//   try {await processDue()} catch {console.error("Subscription sweep failed")}
// },{noOverlap:true});


cron.schedule("* * * * *", async () => {
  try {
    await processDue();
  } catch (error) {
    logFailure("Subscription sweep failed:", error);
  }
}, { noOverlap: true });