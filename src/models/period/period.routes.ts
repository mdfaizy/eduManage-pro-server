import { Router } from "express";
import * as c from "./period.controller.js";
const router = Router();
router.get("/", c.all);
router.post("/", c.create);
router.post("/bulk", c.bulk);
router.patch("/:id", c.update);
router.delete("/:id", c.remove);
export default router;
