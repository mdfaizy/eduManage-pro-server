import { Router } from "express";
import * as c from "./subject.controller.js";
const router = Router();
router.post("/", c.create);
router.get("/all", c.all);
router.get("/:id", c.one);
router.patch("/:id", c.update);
router.patch("/:id/toggle", c.toggle);
export default router;
