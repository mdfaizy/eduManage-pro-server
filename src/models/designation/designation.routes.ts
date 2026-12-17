import { Router } from "express";
import * as c from "./designation.controller.js";
const router = Router();
router.post("/", c.create);
router.get("/", c.all);
router.get("/:id", c.one);
router.patch("/:id", c.update);
router.delete("/:id", c.archive);
export default router;
