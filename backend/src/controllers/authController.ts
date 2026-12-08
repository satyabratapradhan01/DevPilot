import { Request, Response } from "express";
import User from "../models/User";
import { AuthRequest } from "../models/auth.types";
import {
  signAuthToken,
  signRegistrationToken,
  verifyRegistrationToken,
} from "../services/tokenService";
import { sendOtpForPurpose, verifyOtpForPurpose } from "../services/otpService";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Step 1 (Register): Send 6-digit OTP to the user's Gmail/email
export const sendRegisterOTP = async (req: Request, res: Response) => {
  try {
    const email = req.body?.email?.trim().toLowerCase();
    if (!email || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({
        message: "An account with this email already exists. Please log in instead.",
      });
    }

    await sendOtpForPurpose(email, "register");
    return res.json({ message: "OTP sent to your email." });
  } catch (err: any) {
    console.error("sendRegisterOTP error:", err);
    return res.status(500).json({ message: err.message || "Failed to send OTP." });
  }
};

// Step 2 (Register): Verify OTP and return short-lived registrationToken
export const verifyRegisterOTP = async (req: Request, res: Response) => {
  try {
    const email = req.body?.email?.trim().toLowerCase();
    const otp = req.body?.otp;
    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required." });
    }

    const valid = await verifyOtpForPurpose(email, "register", String(otp));
    if (!valid) {
      return res.status(400).json({ message: "Invalid or expired OTP." });
    }

    const registrationToken = signRegistrationToken(email);
    return res.json({
      registrationToken,
      message: "OTP verified. Please complete your profile.",
    });
  } catch (err: any) {
    console.error("verifyRegisterOTP error:", err);
    return res.status(500).json({ message: err.message || "OTP verification failed." });
  }
};

// Step 3 (Register): Save basic profile (name, profession) and issue auth JWT
export const completeRegister = async (req: Request, res: Response) => {
  try {
    const { registrationToken, name, profession } = req.body;
    if (!registrationToken || typeof registrationToken !== "string") {
      return res.status(400).json({ message: "Verification session missing. Please verify your OTP again." });
    }
    if (!name?.trim() || !profession?.trim()) {
      return res.status(400).json({ message: "Name and working profession are required." });
    }

    let email: string;
    try {
      ({ email } = verifyRegistrationToken(registrationToken));
    } catch {
      return res.status(401).json({ message: "OTP session expired. Please verify your email again." });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Account already exists. Please log in." });
    }

    const user = await User.create({
      name: name.trim(),
      email,
      profession: profession.trim(),
      authProviders: ["otp"],
    });

    const token = signAuthToken(user._id.toString());
    return res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profession: user.profession,
      },
      message: "Registration successful",
    });
  } catch (err: any) {
    console.error("completeRegister error:", err);
    return res.status(500).json({ message: err.message || "Registration failed." });
  }
};

// Step 1 (Login): Send 6-digit OTP to an existing user's Gmail/email
export const sendLoginOTP = async (req: Request, res: Response) => {
  try {
    const email = req.body?.email?.trim().toLowerCase();
    if (!email || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: "No account found with this email. Please sign up first.",
      });
    }

    await sendOtpForPurpose(email, "login");
    return res.json({ message: "Login OTP sent to your email." });
  } catch (err: any) {
    console.error("sendLoginOTP error:", err);
    return res.status(500).json({ message: err.message || "Failed to send OTP." });
  }
};

// Step 2 (Login): Verify OTP and issue auth JWT
export const verifyLoginOTP = async (req: Request, res: Response) => {
  try {
    const email = req.body?.email?.trim().toLowerCase();
    const otp = req.body?.otp;
    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required." });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }

    const valid = await verifyOtpForPurpose(email, "login", String(otp));
    if (!valid) {
      return res.status(400).json({ message: "Invalid or expired OTP." });
    }

    if (!user.authProviders.includes("otp")) {
      user.authProviders.push("otp");
      await user.save();
    }

    const token = signAuthToken(user._id.toString());
    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profession: user.profession,
        avatar: user.avatar,
      },
      message: "Login success",
    });
  } catch (err: any) {
    console.error("verifyLoginOTP error:", err);
    return res.status(500).json({ message: err.message || "OTP login failed." });
  }
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.userId).select("-__v");
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json({ user });
  } catch (err: any) {
    return res.status(500).json({ message: err.message });
  }
};

/** PATCH /api/auth/me: update the editable profile fields. */
export const updateMe = async (req: AuthRequest, res: Response) => {
  try {
    const { name, profession } = req.body ?? {};
    const update: Record<string, string> = {};
    if (typeof name === "string") {
      if (!name.trim() || name.trim().length > 80) return res.status(400).json({ message: "Name must be 1 to 80 characters." });
      update.name = name.trim();
    }
    if (typeof profession === "string") {
      if (profession.trim().length > 80) return res.status(400).json({ message: "Profession must be under 80 characters." });
      update.profession = profession.trim();
    }
    const user = await User.findByIdAndUpdate(req.userId, update, { new: true }).select("-__v");
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json({ user });
  } catch (err: any) {
    return res.status(500).json({ message: err.message });
  }
};
