import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.js";
import { ApiError } from "../../middlewares/error.middleware.js";
import { limit } from "../../middlewares/rateLimit.middleware.js";
import { authorizePermissions as allow, platformOnly } from "../../middlewares/permission.middleware.js";
import { SchoolController as school, state } from "./school.controller.js";
const router = Router();
router.post("/requests", limit(5), school.submit);
router.use(authMiddleware);
router.get("/me", allow(["school.read"]), school.profile);
router.patch("/me", allow(["school.update"]), school.update);
router.use(platformOnly);
router.get("/admin-permissions", allow(["platform.admin.provision"]), school.catalog);
router.post("/:id/admins", allow(["platform.admin.provision"]), school.firstAdmin);
router.get("/requests", allow(["platform.request.read"]), school.requests);
router.post(
  "/requests/:id/approve",
  allow([
    "platform.request.approve",
    "platform.school.create",
    "platform.admin.provision",
    "platform.subscription.manage",
  ]),
  school.approve,
);
router.post("/requests/:id/reject", allow(["platform.request.reject"]), school.reject);
router.post("/:id/admins/:userId/invite", allow(["platform.admin.provision"]), school.retry);
router.get("/", allow(["platform.school.read"]), school.list);
router.post("/", allow(["platform.school.create"]), school.create);
router.get("/:id", allow(["platform.school.read"]), school.get);
router.patch("/:id", allow(["platform.school.update"]), school.update);
router.patch(
  "/:id/activate-user/:userId",
  allow(["platform.school.activate", "platform.admin.provision"]),
  state("activate"),
);
for (const action of ["activate", "block", "unblock", "restore"] as const)
  router.patch("/:id/" + action, allow(["platform.school." + action]), state(action));
router.delete("/:id", allow(["platform.school.delete"]), state("delete"));
// Keep unmatched platform requests out of the tenant-only router that follows.
router.use(() => {
  throw new ApiError(404, "School route not found");
});
export default router;
