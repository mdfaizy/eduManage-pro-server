import { Router } from "express";
import * as c from "./classTeacher.controller.js";
const router = Router();
router.post("/", c.create);
router.get("/", c.all);
router.get("/history", c.history);
router.patch("/:id", c.update);
router.delete("/:id", c.remove);
export default router;
