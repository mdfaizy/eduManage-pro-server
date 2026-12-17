import { Router } from "express";
import * as c from "./day.controller.js";
const router = Router();
router.post("/create", c.create);
router.get("/", c.all);
router.patch("/:id", c.update);
export default router;
