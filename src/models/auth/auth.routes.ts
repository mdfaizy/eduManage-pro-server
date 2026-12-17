import {Router} from "express";
import {AuthController as auth} from "./auth.controller.js";
import {authMiddleware,passwordMiddleware} from "../../middlewares/auth.js";
import {limit} from "../../middlewares/rateLimit.middleware.js";

const router=Router();
const loginLimit=limit(40);
router.post("/register-school",limit(5),auth.registerSchool);
router.get("/verify-email",limit(20),auth.verifyEmail);
router.post("/login",loginLimit,auth.login);
router.post("/super-admin/login",loginLimit,auth.superLogin);
router.post("/refresh",limit(120),auth.refresh);
router.post("/logout",auth.logout);
router.post("/logout-all",passwordMiddleware,auth.logoutAll);
router.get("/me",authMiddleware,auth.me);
router.post("/forgot-password",limit(5),auth.forgotPassword);
router.post("/reset-password",limit(10),auth.resetPassword);
router.post("/change-password",limit(10),passwordMiddleware,auth.changePassword);
export default router;
