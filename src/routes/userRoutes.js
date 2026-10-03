import express from "express";
import { requireAuth, allowRoles } from "../middleware/auth.js";

const router = express.Router();

router.get("/me", requireAuth, (req, res) => {
  res.json({ success: true, user: req.user });
});

// Example role-protected endpoints:
router.get("/manufacturer-area", requireAuth, allowRoles("manufacturer"), (req, res) => {
  res.json({ success: true, message: "Manufacturer access granted" });
});

router.get("/contractor-area", requireAuth, allowRoles("contractor"), (req, res) => {
  res.json({ success: true, message: "Contractor access granted" });
});

export default router;