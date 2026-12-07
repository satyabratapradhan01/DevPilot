import express from "express";
import {
  sendRegisterOTP,
  verifyRegisterOTP,
  completeRegister,
  sendLoginOTP,
  verifyLoginOTP,
  getMe,
} from "../controllers/authController";
import {
  googleAuth,
  googleCallback,
  githubAuth,
  githubCallback,
} from "../controllers/oauthController";
import { requireAuth } from "../middleware/authMiddleware";

const authRouter = express.Router();

// Passwordless Gmail OTP registration (3-step: send OTP -> verify OTP -> basic info)
authRouter.post("/register-otp/send", sendRegisterOTP);
authRouter.post("/register-otp/verify", verifyRegisterOTP);
authRouter.post("/register-otp/complete", completeRegister);

// Passwordless Gmail OTP login (2-step: send OTP -> verify OTP)
authRouter.post("/login-otp/send", sendLoginOTP);
authRouter.post("/login-otp/verify", verifyLoginOTP);

// Google & GitHub OAuth
authRouter.get("/google", googleAuth);
authRouter.get("/google/callback", googleCallback);
authRouter.get("/github", githubAuth);
authRouter.get("/github/callback", githubCallback);

authRouter.get("/me", requireAuth, getMe);

export default authRouter;
