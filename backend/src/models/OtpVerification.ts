import mongoose, { Document, Schema } from "mongoose";

export type OtpPurpose = "register" | "login";

export interface IOtpVerification extends Document {
  email: string;
  purpose: OtpPurpose;
  otpHash: string;
  expiresAt: Date;
  attempts: number;
}

const otpVerificationSchema = new Schema<IOtpVerification>(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    purpose: { type: String, enum: ["register", "login"], required: true },
    otpHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
  },
  { timestamps: true },
);

otpVerificationSchema.index({ email: 1, purpose: 1 }, { unique: true });
otpVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const OtpVerification = mongoose.model<IOtpVerification>(
  "OtpVerification",
  otpVerificationSchema,
);

export default OtpVerification;
