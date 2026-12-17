import { Router } from "express";
import * as c from "./schoolTiming.controller.js";
const router = Router();
router.post("/", c.create);
router.get("/", c.all);
router.patch("/:id", c.update);
export default router;
