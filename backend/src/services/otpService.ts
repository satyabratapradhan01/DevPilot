import crypto from "crypto";
import bcrypt from "bcrypt";
import { transporter } from "../config/mailer";
import OtpVerification, { OtpPurpose } from "../models/OtpVerification";

const OTP_TTL_MS = 5 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

export function generateOtp(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

/**
 * Generates, hashes, persists, and emails a 6-digit OTP for login or registration.
 */
export async function sendOtpForPurpose(
  email: string,
  purpose: OtpPurpose,
): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  const otp = generateOtp();
  const otpHash = await bcrypt.hash(otp, 10);
  const expiresAt = new Date(Date.now() + OTP_TTL_MS);

  await OtpVerification.findOneAndUpdate(
    { email: normalizedEmail, purpose },
    { otpHash, expiresAt, attempts: 0 },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  const label = purpose === "register" ? "registration" : "login";
  const subject =
    purpose === "register"
      ? "DevPilot Registration OTP"
      : "DevPilot Login OTP";

  await transporter.sendMail({
    from: process.env.EMAIL,
    to: normalizedEmail,
    subject,
    text: `Your DevPilot ${label} OTP is ${otp}. It expires in 5 minutes.`,
  });
}

/**
 * Validates the submitted OTP against the stored hash, enforcing expiry and attempt caps.
 */
export async function verifyOtpForPurpose(
  email: string,
  purpose: OtpPurpose,
  otp: string,
): Promise<boolean> {
  const normalizedEmail = email.trim().toLowerCase();
  const record = await OtpVerification.findOne({ email: normalizedEmail, purpose });

  if (!record || record.expiresAt.getTime() < Date.now()) {
    return false;
  }
  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    return false;
  }

  const matches = await bcrypt.compare(otp.trim(), record.otpHash);
  if (!matches) {
    record.attempts += 1;
    await record.save();
    return false;
  }

  await OtpVerification.deleteOne({ _id: record._id });
  return true;
}
