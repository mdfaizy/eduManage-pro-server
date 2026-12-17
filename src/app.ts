  import "express-async-errors"; // 🔥 FIRST LINE
  import cookieParser from "cookie-parser";
  import express from "express";
  import cors from "cors";
  import routes from "./routes/index.js";
  // import authRoutes from "./routes/auth.routes.js";
  // import schoolRoutes from "./routes/school.routes.js";
  // import planRoutes from "./routes/plan.routes.js";
  import { errorHandler } from "./middlewares/error.middleware.js";

  const app = express();
const origin=new URL(process.env.FRONTEND_URL || "http://localhost:3000").origin;
app.set("json replacer",(key:string,value:unknown)=>["password","tokenHash","tempPassword"].includes(key)?undefined:value);
app.use((req,res,next)=>{
  if(!["GET","HEAD","OPTIONS"].includes(req.method) && ((req.headers.origin && req.headers.origin!==origin) || req.headers["sec-fetch-site"]==="cross-site")) return res.sendStatus(403);
  next();
});

app.use(
  cors({
    origin,
    credentials: true,
  })
);

// ✅ cookieParser FIRST
app.use(cookieParser());

// ✅ then body parser
app.use(express.json());

app.get("/", (_req, res) => {
  res.send("Server is running 🚀");
});

app.use("/api", routes);
app.use(errorHandler);

export default app;