import express from 'express'

const router = express.Router();

import {
  signup,
  login,
  sendOTP,
  forgotPassword,
} from "../controllers/authController.js";

router.post("/signup", signup);

router.post("/login", login);

router.post("/send-otp", sendOTP);

router.post("/forgot-password", forgotPassword);

export default router;