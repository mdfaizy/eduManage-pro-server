import type {RequestHandler} from "express";

export function limit(max:number, windowMs=900000):RequestHandler{
  const clients=new Map<string,{until:number;count:number}>();
  const timer=setInterval(()=>{for(const [key,v] of clients) if(v.until<=Date.now()) clients.delete(key)},windowMs);
  timer.unref();
  return (req,res,next)=>{
    const key=req.ip??"unknown";
    let bucket=clients.get(key);
    if(!bucket || bucket.until<=Date.now()){
      bucket={until:Date.now()+windowMs,count:0};
      clients.set(key,bucket);
    }
    if(++bucket.count>max) return res.status(429).json({message:"Try again later"});
    next();
  };
}
