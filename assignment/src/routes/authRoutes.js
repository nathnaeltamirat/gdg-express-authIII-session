import { Router } from "express";
import { signup, login, logout, dashboard } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.get("/dashboard", protect, dashboard);

export default router;
