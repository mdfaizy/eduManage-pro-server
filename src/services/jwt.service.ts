import jwt from "jsonwebtoken";
import { z } from "zod";

const claims = z.object({userId:z.number().int().positive(),sid:z.number().int().positive(),exp:z.number()});
const options = {issuer:"school-erp",audience:"school-erp-api"};
function secret() {
  const key=process.env.JWT_SECRET;
  if (!key || Buffer.byteLength(key)<32) throw new Error("JWT_SECRET must contain at least 32 bytes");
  return key;
}
export const JWTService = {
  generateAccessToken(userId:number,sid:number) {
    return jwt.sign({userId,sid},secret(),{...options,algorithm:"HS256",expiresIn:"15m"});
  },
  verify(token:string) {
    return claims.parse(jwt.verify(token,secret(),{...options,algorithms:["HS256"]}));
  },
};
