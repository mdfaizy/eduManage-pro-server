import type { Principal } from "../models/auth/auth.repository.js";
declare global {
  namespace Express {
    interface Request {user?: Principal}
  }
}
export {};
